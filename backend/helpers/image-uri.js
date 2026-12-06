export function imageUri(image) {
  return `data:image/webp;base64,${Buffer.from(image).toString("base64")}`;
}

export const productImages = {
  select: { id: true, name: true, data: true },
  orderBy: [{ position: "asc" }, { id: "asc" }],
};

export const coverImage = {
  ...productImages,
  select: { data: true },
  take: 1,
};
