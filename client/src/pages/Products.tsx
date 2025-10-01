import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Form,
  Image,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { v4 as uuidv4 } from "uuid";
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import type { Category, ProductFormValues } from "../utils/type";

type ProductStatus = "active" | "inactive";

export default function Products() {
  const [rows, setRows] = useState<ProductFormValues[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductFormValues | null>(null);
  const [categories, setCategories] = useState<Category[]>([])

  //Biến ảnh
  const [url, setUrl] = useState<string>("")

  //Hàm lấy ảnh
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file: any = e.target.files?.[0]
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", import.meta.env.VITE_PROJECT_NAME);
    formData.append("cloud_name", import.meta.env.VITE_CLOUD_NAME)

    try {
      const response = await axios.post(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUD_NAME}/image/upload`, formData);
      console.log("55", response);
      setUrl(response.data.url);
    } catch (error) {

    }
  }

  //Hàm lấy tất cả danh sách sản phẩm (products)
  const getAllProduct = async () => {
    try {
      const response = await axios.get("http://localhost:8080/products");
      console.log(88, response);
      setRows(response.data)
    } catch (error) {

    }

  }
  // getAllProduct();

  //Hàm lấy tất cả danh mục trong json server
  const getAllCategory = async () => {
    try {
      const response = await axios.get("http://localhost:8080/categories")
      setCategories(response.data);
    } catch (error) {
      console.log("err", error);
    }
  }
  // Hàm thêm mới sản phẩm vào DB.JSON
  const addProduct = async (new_product: ProductFormValues) => {
    const response = await axios.post(`http://localhost:8080/products`, new_product);
    console.log("Giá trị trả về", response);
    setRows([...rows, response.data]);
  }

  useEffect(() => {
    getAllCategory();
    getAllProduct();
  }, [])

  const filtered = useMemo(() => {
    return rows
      .filter((r) =>
        search
          ? (r.name + r.code).toLowerCase().includes(search.toLowerCase())
          : true
      )
      .filter((r) => (statusFilter ? r.status === statusFilter : true));
  }, [rows, search, statusFilter]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const columns: ColumnsType<ProductFormValues> = [
    { title: "Mã", dataIndex: "code", key: "code", width: 120 },
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Danh mục", dataIndex: "category", key: "category", width: 160 },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      width: 140,
      render: (v: number) => v.toLocaleString() + " đ",
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (src: string) => (src ? <Image src={src} width={56} /> : "-"),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (s: string) => (s === "active" ? "Hoạt động" : "Ngừng"),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button size="small" type="primary" onClick={() => onEdit(record)}>
            Sửa
          </Button>
          <Button size="small" danger onClick={() => onDelete(record.id)}>
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  function onAdd() {
    setEditing(null);
    setOpen(true);
  }

  function onEdit(row: ProductFormValues) {
    setEditing(row);
    setOpen(true);
  }

  function onDelete(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }


  function onSubmit(values: ProductFormValues) {
    if (url === "") {
      return;
    }

    const next: ProductFormValues = {

      name: values.name,
      categoryId: values.categoryId,
      price: Number(values.price) || 0,
      image: url,
      status: values.status,
    };
    // console.log("r", next);

    // setRows((prev) => {
    //   if (editing) return prev.map((r) => (r.id === editing.id ? next : r));
    //   return [...prev, next];
    // });
    addProduct(next)
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold">Quản lý sản phẩm</div>
        <Button type="primary" onClick={onAdd}>
          Thêm mới
        </Button>
      </div>

      <div className="flex justify-end gap-3">
        <Select
          placeholder="Trạng thái"
          className="min-w-40"
          allowClear
          value={statusFilter || undefined}
          onChange={(v) => setStatusFilter((v as ProductStatus) || "")}
          options={[
            { value: "all", label: "Tất cả" },
            { value: "active", label: "Hoạt động" },
            { value: "inactive", label: "Ngừng hoạt động" },
          ]}
        />
        <Input
          style={{ width: "300px" }}
          placeholder="Tìm kiếm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table
        columns={columns}
        dataSource={paged}
        pagination={false}
        rowKey="id"
      />

      <div className="flex justify-end">
        <Pagination
          current={page}
          pageSize={pageSize}
          total={filtered.length}
          onChange={setPage}
        />
      </div>

      <Modal
        title={editing ? "Sửa sản phẩm" : "Thêm mới sản phẩm"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          layout="vertical"
          onFinish={onSubmit}
          initialValues={editing ?? { status: "active" }}
        >

          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, message: "Nhập tên" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="categoryId"
            label="Danh mục"
            rules={[{ required: true, message: "Chọn danh mục" }]}
          >
            <Select
              // options={[
              //   { value: "1", label: "Danh mục 1" },
              //   { value: "2", label: "Danh mục 2" },
              //   { value: "3", label: "Danh mục 3" },
              // ]}

              options={
                categories.map((item: Category) => {
                  return {
                    value: item.id,
                    label: `Danh mục ${item.name}`
                  }
                })
              }

              placeholder="Nhập tên danh mục"
            />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá"
            rules={[{ required: true, message: "Nhập giá" }]}
          >
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item name="image" label="Ảnh (URL)">
            <Input type="file" placeholder="Dán URL ảnh" onChange={handleChange} />
          </Form.Item>
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: "active", label: "Hoạt động" },
                { value: "inactive", label: "Ngừng" },
              ]}
            />
          </Form.Item>
          <Form.Item noStyle>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setOpen(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
