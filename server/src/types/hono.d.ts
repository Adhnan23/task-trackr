import "hono";

declare module "hono" {
  interface HonoRequest<T = any, P = any> {
    validatedBody?: T;
    validatedParam?: P;
    validatedQuery?: P;
  }
}
