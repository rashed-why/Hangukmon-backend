import { Transform, plainToInstance } from 'class-transformer';

export function TransformToDtoArray<T>(dto: new () => T) {
  return Transform(({ value }) => {
    try {
      let items: any[] = [];

      // // Case 1: From Swagger - stringified JSON array
      // if (typeof value === 'string') {
      //   const parsed = JSON.parse(value);
      //   items = Array.isArray(parsed) ? parsed : [parsed];
      // }
      // Case 1: Stringified input (e.g. from Swagger or raw body)
      if (typeof value === 'string') {
        let parsed: any;

        try {
          // Attempt direct parse first
          parsed = JSON.parse(value);
        } catch {
          // Try to fix malformed input (e.g. object list not wrapped in [])
          const fixed = `[${value}]`;
          parsed = JSON.parse(fixed);
        }

        items = Array.isArray(parsed) ? parsed : [parsed];
      }

      // Case 2: Direct array (e.g. multiple -F inputs)
      else if (Array.isArray(value)) {
        items = value;
      } else {
        return [];
      }

      // Normalize each item to object before transforming
      const transformed = items
        .map((item) => {
          if (typeof item === 'string') {
            try {
              item = JSON.parse(item); // Handle nested JSON string
            } catch (err) {
              console.warn(
                `[TransformToDtoArray] Skipping invalid nested JSON for ${dto.name}:`,
                item,
              );
              return null;
            }
          }

          return plainToInstance(dto, item);
        })
        .filter((item): item is T => item !== null);
      return transformed;
    } catch (e) {
      console.error(`[TransformToDtoArray] Error for ${dto.name}:`, e);
      return [];
    }
  });
}
