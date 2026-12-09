/**
 * A small JSON Schema checker for teaching. It covers the common keywords:
 * type, properties, required, additionalProperties, enum, items,
 * minimum, maximum, minLength, maxLength, minItems and maxItems.
 * It is not a full validator. Real apps should use a proper library.
 */

export type SchemaError = { path: string; message: string };

type Schema = {
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: boolean | Schema;
  enum?: unknown[];
  const?: unknown;
  items?: Schema;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
};

function typeOf(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

function matchesType(value: unknown, type: string): boolean {
  const actual = typeOf(value);
  if (type === "number") return actual === "number" || actual === "integer";
  return actual === type;
}

function show(value: unknown): string {
  const text = JSON.stringify(value);
  return text && text.length > 40 ? `${text.slice(0, 37)}...` : String(text);
}

export function validateJson(value: unknown, schema: Schema, path = "$"): SchemaError[] {
  const errors: SchemaError[] = [];
  if (!schema || typeof schema !== "object") return errors;

  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => matchesType(value, t))) {
      errors.push({
        path,
        message: `should be ${types.join(" or ")}, but got ${typeOf(value)} (${show(value)})`,
      });
      return errors;
    }
  }

  if (schema.enum && !schema.enum.some((option) => JSON.stringify(option) === JSON.stringify(value))) {
    errors.push({
      path,
      message: `should be one of ${schema.enum.map((e) => show(e)).join(", ")}, but got ${show(value)}`,
    });
  }

  if ("const" in schema && JSON.stringify(schema.const) !== JSON.stringify(value)) {
    errors.push({ path, message: `should be exactly ${show(schema.const)}` });
  }

  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push({ path, message: `should be at least ${schema.minimum}, but got ${value}` });
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push({ path, message: `should be at most ${schema.maximum}, but got ${value}` });
    }
  }

  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push({ path, message: `should have at least ${schema.minLength} characters` });
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push({ path, message: `should have at most ${schema.maxLength} characters` });
    }
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push({ path, message: `should have at least ${schema.minItems} items` });
    }
    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      errors.push({ path, message: `should have at most ${schema.maxItems} items` });
    }
    if (schema.items) {
      value.forEach((item, index) => {
        errors.push(...validateJson(item, schema.items as Schema, `${path}[${index}]`));
      });
    }
  }

  if (typeOf(value) === "object") {
    const record = value as Record<string, unknown>;
    for (const key of schema.required ?? []) {
      if (!(key in record)) {
        errors.push({ path, message: `is missing the required field "${key}"` });
      }
    }
    const props = schema.properties ?? {};
    for (const [key, child] of Object.entries(record)) {
      if (props[key]) {
        errors.push(...validateJson(child, props[key], `${path}.${key}`));
      } else if (schema.additionalProperties === false) {
        errors.push({ path: `${path}.${key}`, message: "is not allowed. The schema does not list this field" });
      } else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
        errors.push(...validateJson(child, schema.additionalProperties, `${path}.${key}`));
      }
    }
  }

  return errors;
}

export type ParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: string };

export function parseJson(text: string): ParseResult {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Not valid JSON" };
  }
}
