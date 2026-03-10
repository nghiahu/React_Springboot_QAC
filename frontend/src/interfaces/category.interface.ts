export type CategoryResponse = {
  id: number
  name: string
  parentId?: number | null
  parentName?: string | null
  subCategories?: CategoryResponse[] | null
  createdAt?: string | null
  updatedAt?: string | null
}

export type CategoryRequest = {
  name: string
  parentId?: number | null
}
