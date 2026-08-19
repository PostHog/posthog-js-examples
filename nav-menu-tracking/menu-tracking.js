// Navigation menu tracking with one delegated handler.
//
// This is the named-capture route. It reads plain data-menu-* attributes and
// fires named events. One handler covers the mega menu and the mobile menu.
//
// The handler sends only four custom properties:
//   menu_type          the menu wrapper, for example "mega" or "mobile"
//   menu_section       the section the visitor opened, for example "products"
//   menu_item          the link the visitor clicked, for example "docs"
//   menu_item_position the 1-based position of the link inside its section
//
// It leaves page_path and device_type out on purpose. Autocapture already sends
// $pathname, $device_type, and $host on every event. Event names and these four
// properties stay the same after a subdomain moves into the main domain.

// Read the menu_type from the closest menu wrapper.
function menuTypeOf(element) {
    const wrapper = element.closest('[data-menu-type]')
    return wrapper ? wrapper.dataset.menuType : undefined
}

// Fire "menu section toggled" when the visitor opens a section.
function onSectionToggle(button) {
    const expanded = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!expanded))

    // Send the event only on open, not on close.
    if (expanded) {
        return
    }

    posthog.capture('menu section toggled', {
        menu_type: menuTypeOf(button),
        menu_section: button.dataset.menuSection,
    })
}

// Find the 1-based position of a link inside its section panel.
function positionOf(link) {
    const panel = link.closest('.section-panel')
    if (!panel) {
        return undefined
    }
    const links = Array.from(panel.querySelectorAll('a[data-menu-item]'))
    return links.indexOf(link) + 1
}

// Read the section name from the link or from its section button.
function sectionOf(link) {
    if (link.dataset.menuSection) {
        return link.dataset.menuSection
    }
    const section = link.closest('.menu-section')
    const button = section ? section.querySelector('[data-menu-section]') : null
    return button ? button.dataset.menuSection : undefined
}

// Fire "nav item clicked" when the visitor clicks a menu link.
function onItemClick(link) {
    posthog.capture('nav item clicked', {
        menu_type: menuTypeOf(link),
        menu_section: sectionOf(link),
        menu_item: link.dataset.menuItem,
        menu_item_position: positionOf(link),
    })
}

// One delegated listener on the document handles every menu.
document.addEventListener('click', function (event) {
    const toggle = event.target.closest('.section-toggle')
    if (toggle) {
        onSectionToggle(toggle)
        return
    }

    const link = event.target.closest('a[data-menu-item]')
    if (link) {
        onItemClick(link)
    }
})

// The hamburger button shows or hides the mobile menu.
const mobileToggle = document.getElementById('mobile-toggle')
const mobileMenu = document.getElementById('mobile-menu')
if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', function () {
        const open = mobileMenu.hasAttribute('hidden')
        if (open) {
            mobileMenu.removeAttribute('hidden')
        } else {
            mobileMenu.setAttribute('hidden', '')
        }
        mobileToggle.setAttribute('aria-expanded', String(open))
    })
}
