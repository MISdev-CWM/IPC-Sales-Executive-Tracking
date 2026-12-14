import { z } from 'zod';

const shopFields = {
  name: z.string().trim().min(2).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().trim().min(2).max(300),
};

const shopId = z.string().regex(/^[0-9a-fA-F]{24}$/);

export const shopIdSchema = z.object({
  params: z.object({ id: shopId }),
});

export const createShopSchema = z.object({
  body: z.object(shopFields).strict(),
});

export const updateShopSchema = z.object({
  params: z.object({ id: shopId }),
  body: z.object({
    name: shopFields.name.optional(),
    latitude: shopFields.latitude.optional(),
    longitude: shopFields.longitude.optional(),
    address: shopFields.address.optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided'),
});
