export type FieldIssue = { field: string; message: string };

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public issues: FieldIssue[] = [],
  ) {
    super(message);
  }
}
