import { QueryBuilderResponseModel } from "../../domain/models/query-builder";

export interface iQueryBuilderEntityDatasource {
  //getAll(): Promise<any>;
  getById(id: number): Promise<QueryBuilderResponseModel | null>;
}
