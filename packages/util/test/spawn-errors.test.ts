import { describe, expect, test } from "bun:test"
import { describeSpawnError } from "../src/cross-spawn-spawner.js"

const error = (code: string) => Object.assign(new Error(code), { code }) as NodeJS.ErrnoException

describe("describeSpawnError", () => {
  test("names resource exhaustion instead of leaving it on Unknown", () => {
    expect(describeSpawnError(error("EAGAIN"))).toBe(
      "the operating system could not create the process: out of memory or process limit reached",
    )
    expect(describeSpawnError(error("ENOMEM"))).toBe("the operating system could not allocate memory for the process")
  })

  test("stays silent for codes that already describe themselves", () => {
    expect(describeSpawnError(error("ENOENT"))).toBeUndefined()
    expect(describeSpawnError(error("EACCES"))).toBeUndefined()
    expect(describeSpawnError(error("EBUSY"))).toBeUndefined()
  })

  test("handles a missing code", () => {
    expect(describeSpawnError(new Error("no code") as NodeJS.ErrnoException)).toBeUndefined()
  })
})
