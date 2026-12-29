import { existsSync } from "node:fs"
import { registerHooks } from "node:module"

// The Convex bundler resolves extensionless relative imports; Node does not.
registerHooks({
  resolve: (specifier, context, nextResolve) => {
    if (!specifier.startsWith(".") || !context.parentURL) return nextResolve(specifier, context)
    const extension = ["", ".ts", ".js"].find((candidate) =>
      existsSync(new URL(specifier + candidate, context.parentURL))
    )
    return nextResolve(specifier + (extension ?? ""), context)
  },
})
