import type { CollectionSlug, Config } from 'payload'

export type MyLocationFieldConfig = {
  /**
   * List of collections to add the location field
   */
  collections?: Partial<Record<CollectionSlug, true>>
  disabled?: boolean
}

export const myLocationField =
  (pluginOptions: MyLocationFieldConfig = {}) =>
  (config: Config): Config => {
    if (!config.collections) {
      config.collections = []
    }

    if (pluginOptions.collections) {
      for (const collectionSlug in pluginOptions.collections) {
        const collection = config.collections.find((c) => c.slug === collectionSlug)

        if (collection) {
          collection.fields.push({
            name: 'location',
            type: 'point',
            admin: {
              components: {
                Cell: 'my-location-field/components#LocationCell',
                Field: 'my-location-field/components#LocationField',
              },
            },
            label: 'Location',
          })
        }
      }
    }

    // If disabled, don’t register UI
    if (pluginOptions.disabled) {
      return config
    }

    return config
  }
