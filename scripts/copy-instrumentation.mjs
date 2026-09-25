import { copyFile, mkdir } from 'node:fs/promises'

const outputDirectory = new URL('../.output/server/', import.meta.url)
const sourceFile = new URL('../instrument.server.mjs', import.meta.url)
const outputFile = new URL('instrument.server.mjs', outputDirectory)

await mkdir(outputDirectory, { recursive: true })
await copyFile(sourceFile, outputFile)
