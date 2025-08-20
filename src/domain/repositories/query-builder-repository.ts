import { QueryBuilderRepository } from "../interfaces/repositories/query-builder-repository";
import { iQueryBuilderEntityDatasource } from "../../data/interfaces/query-builder-datasource";
import { QueryBuilderResponseModel } from "../models/query-builder";

export class QueryBuilderRepositoryImpl implements QueryBuilderRepository {
  queryBuilderDataSource: iQueryBuilderEntityDatasource;

  constructor(queryBuilderDataSource: iQueryBuilderEntityDatasource) {
    this.queryBuilderDataSource = queryBuilderDataSource;
  }

  async getQueryBuilder(id: number): Promise<QueryBuilderResponseModel | null> {
    try {
      const result = await this.queryBuilderDataSource.getById(id);
      return result;
    } catch (error) {
      throw error;
    }
  }
}
