/** Reads a text field from FormData (FormData.get can also return a File). */
export function formField(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}
