export default defineEventHandler(async (event) => {
  return await getSettings(event)
})