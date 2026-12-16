/** JSON for a <script type="application/json"> block: `<` is escaped so it cannot end the tag. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
