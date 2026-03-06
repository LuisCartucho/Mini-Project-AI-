export interface ConvertResponse {
  input: string;
  parsed: {
    tool: string;
    args: {
      value: number;
    };
  };
  result: {
    ok: boolean;
    value: number;
    unit: string;
  };
}