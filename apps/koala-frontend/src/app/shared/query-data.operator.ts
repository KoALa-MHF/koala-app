import { OperatorFunction, map } from 'rxjs';

/**
 * Maps an Apollo query result to its data.
 *
 * Apollo Client 4 types the data of a query result as possibly undefined. With the default error
 * policy a failed query errors the observable instead, so a successful result always has data.
 */
export function queryData<TData>(): OperatorFunction<{ data?: TData | undefined }, TData> {
  return map((result) => {
    if (!result.data) {
      throw new Error('GraphQL query result without data');
    }
    return result.data;
  });
}
