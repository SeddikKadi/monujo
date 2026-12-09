import { describe, expect, it } from "vitest"
import { mount } from "@vue/test-utils"
import DropdownButton from "@/components/DropdownButton.vue"

function renderDropdown(options: any[], modelValue: string) {
  const wrapper = mount(DropdownButton, { props: { options, modelValue } })
  const button = wrapper.get("button")
  const items = wrapper.findAll(".dropdown-item")
  return { wrapper, button, items }
}

describe("DropdownButton", () => {
  it("shows the labels alone when no option has an icon", async () => {
    const { wrapper, button, items } = renderDropdown(
      [
        { value: "daily", label: "Day(s)" },
        { value: "weekly", label: "Week(s)" },
      ],
      "weekly"
    )

    expect(button.text()).toBe("Week(s)")
    expect(items.map((item) => item.text())).toEqual(["Day(s)", "Week(s)"])
    expect(wrapper.find(".option-icon").exists()).toBe(false)

    await items[0].trigger("click")
    expect(wrapper.emitted("update:modelValue")).toEqual([["daily"]])
  })

  it("shows an icon of the icon library before the label", () => {
    const { button, items } = renderDropdown(
      [
        { value: "user", label: "Person", icon: "user" },
        { value: "wallet", label: "Wallet", icon: "wallet" },
      ],
      "wallet"
    )

    const icons = items.map((item) =>
      item.get(".option-icon .fa-icon-stub").attributes("icon")
    )
    expect(icons).toEqual(["user", "wallet"])
    expect(items.map((item) => item.text())).toEqual(["Person", "Wallet"])
    expect(
      button.get(".option-icon .fa-icon-stub").attributes("icon")
    ).toBe("wallet")
    expect(button.text()).toBe("Wallet")
  })

  it("shows an image before the label, a flag for instance", () => {
    const { button, items } = renderDropdown(
      [
        { value: "en-US", label: "English (US)", image: "/flags/us.svg" },
        { value: "fr-FR", label: "Français (France)", image: "/flags/fr.svg" },
      ],
      "fr-FR"
    )

    const images = items.map((item) =>
      item.get(".option-icon img").attributes("src")
    )
    expect(images).toEqual(["/flags/us.svg", "/flags/fr.svg"])
    expect(button.get(".option-icon img").attributes("src")).toBe(
      "/flags/fr.svg"
    )
  })

  it("keeps the labels aligned when only some options have an icon", () => {
    const { button, items } = renderDropdown(
      [
        { value: "user", label: "Person", icon: "user" },
        { value: "other", label: "Other" },
      ],
      "other"
    )

    expect(items[0].find(".option-icon .fa-icon-stub").exists()).toBe(true)
    expect(items[1].get(".option-icon").element.children).toHaveLength(0)
    expect(button.find(".option-icon").exists()).toBe(false)
  })
})
