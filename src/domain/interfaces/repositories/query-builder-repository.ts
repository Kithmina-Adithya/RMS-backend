import {
  QueryBuilderRequestModel,
  QueryBuilderResponseModel,
} from "../../models/query-builder";

export interface QueryBuilderRepository {
  getQueryBuilder(id: number): Promise<QueryBuilderResponseModel | null>;
}
