export type Category = {
    id:number,
    name:string
}

export type ProductFormValues = {
    id?:number,
    name: string;
    categoryId?: string;
    price: number | string;
    image?: string;
    status: string;
  }