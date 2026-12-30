import { Plugin } from "@opencode/plugin/tui"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default Plugin.define({
  id: "ctrl-o-expand",
  setup(ctx) {
    const get = () => {
      const cmds = ctx.keymap.commands()
      const title = (id: string) => cmds.find((c) => c.id === id)?.title ?? ""
      const verbosity = /Verbosity:\s*(\w+)/i.exec(title("session.verbosity.cycle"))?.[1]?.toLowerCase()
      const t = title("session.toggle.thinking")
      return { verbosity, thinking: t ? t.startsWith("Collapse") : undefined }
    }
    const step = async (id: string, read: () => unknown) => {
      const before = read()
      ctx.keymap.dispatch(id)
      for (let i = 0; i < 75 && read() === before; i++) await sleep(20)
    }

    ctx.keymap.layer(() => ({
      mode: "global",
      priority: 20,
      commands: [{
        id: "ctrl-o-expand.toggle",
        title: "Toggle expanded transcript",
        group: "Session",
        bind: "ctrl+o",
        run: async () => {
          if (ctx.ui.router.current().type !== "session") return false
          const { verbosity, thinking } = get()
          if (!verbosity || thinking === undefined) return false
          const open = verbosity === "high"
          const target = open ? "low" : "high"
          for (let i = 0; i < 2 && get().verbosity !== target; i++)
            await step("session.verbosity.cycle", () => get().verbosity)
          if (get().thinking !== !open) await step("session.toggle.thinking", () => get().thinking)
          return true
        },
      }],
    }))
  },
})
