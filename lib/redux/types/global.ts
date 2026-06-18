export interface IPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
export interface IGlobalApiResponse<T, M = undefined> {
  message: string;
  success: boolean;
  data: T;
  meta?: M;
  pagination?: IPagination;
}

export interface ICatchError {
  message:string
  
}