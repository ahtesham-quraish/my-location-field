import dotenv from 'dotenv'
import payload from 'payload'

dotenv.config()

const run = async () => {
  await payload.init({
    config: (await import('./payload.config.js')).default,
  })

  const existing = await payload.find({
    collection: 'users',
    where: {
      email: { equals: 'admin@example.com' },
    },
  })

  if (existing.totalDocs === 0) {
    const user = await payload.create({
      collection: 'users',
      data: {
        email: 'admin@example.com',
        password: 'test1234',
      },
    })

    console.log('✅ Created user:', user)
  } else {
    console.log('ℹ️ User already exists')
  }

  process.exit(0)
}
run().catch((err) => {
  console.error('Error creating user:', err)
  process.exit(1)
})
