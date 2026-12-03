export function imageUri(image) {
  return `data:image/webp;base64,${Buffer.from(image).toString("base64")}`;
}
