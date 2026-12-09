import { describe, expect, it, vi } from "vitest"
import { mount, flushPromises } from "@vue/test-utils"
import LangPrefs from "@/components/LangPrefs.vue"

async function renderLangPrefs(savedLanguage: string | null) {
  const settings = { language: savedLanguage }
  const localSettings = {
    load: vi.fn(async () => settings),
    save: vi.fn(async () => undefined),
  }
  const store = { dispatch: vi.fn(async () => undefined) }
  const wrapper = mount(LangPrefs, {
    global: {
      mocks: {
        $gettext: (msg: string) => msg,
        $language: {
          available: {
            "en-US": "English (US)",
            "fr-FR": "Français (France)",
            "eo": "Esperanto",
          },
          current: "en-US",
        },
        $localSettings: localSettings,
        $store: store,
      },
      stubs: { "fa-icon": true },
    },
  })
  await flushPromises()
  return { wrapper, settings, localSettings, store }
}

describe("LangPrefs", () => {
  it("hides the language list while the app language is followed", async () => {
    const { wrapper } = await renderLangPrefs(null)

    expect(wrapper.find(".dropdown").exists()).toBe(false)
    expect(wrapper.find("select").exists()).toBe(false)
  })

  it("lists the languages in the app dropdown, on the saved one", async () => {
    const { wrapper } = await renderLangPrefs("fr-FR")

    const dropdown = wrapper.get(".dropdown")
    expect(wrapper.find("select").exists()).toBe(false)
    expect(dropdown.attributes("aria-label")).toBe("Language settings")
    expect(dropdown.get("button").text()).toBe("Français (France)")
    const items = dropdown.findAll(".dropdown-item").map((item) => item.text())
    expect(items).toEqual(["English (US)", "Français (France)", "Esperanto"])
  })

  it("shows the flag of each language, when it has one", async () => {
    const { wrapper } = await renderLangPrefs("fr-FR")

    const dropdown = wrapper.get(".dropdown")
    const [english, french, esperanto] = dropdown.findAll(".dropdown-item")
    expect(english.get("img").attributes("src")).toMatch(/us\.svg$/)
    expect(french.get("img").attributes("src")).toMatch(/fr\.svg$/)
    expect(esperanto.find("img").exists()).toBe(false)
    expect(dropdown.get("button img").attributes("src")).toMatch(/fr\.svg$/)
  })

  it("saves and applies the language picked in the dropdown", async () => {
    const { wrapper, settings, localSettings, store } = await renderLangPrefs(
      "fr-FR"
    )

    const dropdown = wrapper.get(".dropdown")
    await dropdown.get("button").trigger("click")
    expect(dropdown.classes()).toContain("is-active")
    await dropdown.findAll(".dropdown-item")[0].trigger("click")
    await flushPromises()

    expect(dropdown.classes()).not.toContain("is-active")
    expect(dropdown.get("button").text()).toBe("English (US)")
    expect(settings.language).toBe("en-US")
    expect(localSettings.save).toHaveBeenCalledWith({ language: "en-US" })
    expect(store.dispatch).toHaveBeenCalledWith("switchLocale", "en-US")
  })
})
