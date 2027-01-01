/**
 * A minimal page for tests: just what the views use. Layout, styles and real focus order are not
 * covered; they are checked in a browser.
 */
class FakeClassList {
  /** @param {FakeElement} owner */
  constructor(owner) {
    this.owner = owner;
  }

  names() {
    return this.owner.className.split(' ').filter(Boolean);
  }

  /** @param {string} name */
  contains(name) {
    return this.names().includes(name);
  }

  /** @param {string} name */
  add(name) {
    if (!this.contains(name)) this.owner.className = [...this.names(), name].join(' ');
  }

  /** @param {string} name @param {boolean} isOn */
  toggle(name, isOn) {
    if (isOn) this.add(name);
    else
      this.owner.className = this.names()
        .filter((other) => other !== name)
        .join(' ');
  }
}

class FakeElement extends EventTarget {
  /** @param {string} tag */
  constructor(tag) {
    super();
    this.tag = tag;
    this.className = '';
    this.classList = new FakeClassList(this);
    this.lang = '';
    this.value = '';
    this.href = '';
    this.tabIndex = -1;
    this.returnValue = '';
    this.hidden = false;
    this.disabled = false;
    this.style = { setProperty() {} };
    /** @type {Record<string, string>} */
    this.dataset = {};
    /** @type {Map<string, string>} */
    this.attributes = new Map();
    /** @type {(FakeElement | string)[]} */
    this.children = [];
    /** @type {FakeElement | null} */
    this.parent = null;
  }

  /** @returns {string} */
  get textContent() {
    return this.children
      .map((child) => (typeof child === 'string' ? child : child.textContent))
      .join(' ');
  }

  set textContent(text) {
    this.children = [text];
  }

  /** @param {string} name @param {string} value */
  setAttribute(name, value) {
    this.attributes.set(name, value);
    if (name === 'hidden' || name === 'disabled') this[name] = true;
    if (name === 'href') this.href = value;
  }

  /** @param {(FakeElement | string)[]} nodes */
  append(...nodes) {
    for (const node of nodes) {
      if (node instanceof FakeElement) node.parent = this;
      this.children.push(node);
    }
  }

  /** @param {(FakeElement | string)[]} nodes */
  replaceChildren(...nodes) {
    this.children = [];
    this.append(...nodes);
  }

  /** @param {FakeElement} node */
  replaceWith(node) {
    const siblings = this.parent?.children ?? [];
    siblings[siblings.indexOf(this)] = node;
    node.parent = this.parent;
  }

  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
  }

  /** @returns {FakeElement[]} all elements below this one */
  all() {
    return this.children.flatMap((child) =>
      typeof child === 'string' ? [] : [child, ...child.all()],
    );
  }

  /** Knows tag names, and "dialog[open]". @param {string} selector */
  querySelector(selector) {
    const tag = selector.replace('[open]', '');
    return this.all().find((element) => element.tag === tag) ?? null;
  }

  focus() {
    fakeFocus.element = this;
  }

  getAnimations() {
    return [];
  }

  showModal() {}

  /** @param {string} value */
  close(value) {
    this.returnValue = value;
    this.dispatchEvent(new Event('close'));
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent(new Event('click'));
    if (this.attributes.get('type') === 'submit') this.form()?.dispatchEvent(new Event('submit'));
  }

  /** @returns {FakeElement | null} */
  form() {
    return this.tag === 'form' ? this : (this.parent?.form() ?? null);
  }
}

/** @type {{ element: FakeElement | null }} */
export const fakeFocus = { element: null };

/** Address bar and history as far as the app uses them. */
function createAddress() {
  const entries = [{ hash: '#/', state: /** @type {unknown} */ (null) }];
  const current = () => entries[entries.length - 1];
  const changed = () => dispatchEvent(new Event('hashchange'));
  const location = {
    get hash() {
      return current().hash;
    },
    set hash(hash) {
      entries.push({ hash, state: null });
      changed();
    },
    /** @param {string} hash */
    replace(hash) {
      entries[entries.length - 1] = { hash, state: null };
      changed();
    },
  };
  const history = {
    get state() {
      return current().state;
    },
    back() {
      entries.pop();
      changed();
    },
    /** @param {unknown} state @param {string} _ @param {string} hash */
    pushState(state, _, hash) {
      entries.push({ hash, state });
    },
    /** @param {unknown} state */
    replaceState(state) {
      current().state = state;
    },
  };
  return { location, history };
}

/** Installs the page as globals of this test file and returns its body. */
export function installFakeDom() {
  const body = new FakeElement('body');
  const document = Object.assign(new EventTarget(), {
    body,
    documentElement: new FakeElement('html'),
    title: '',
    hidden: false,
    createElement: (/** @type {string} */ tag) => new FakeElement(tag),
    createElementNS: (/** @type {string} */ _, /** @type {string} */ tag) => new FakeElement(tag),
    querySelector: (/** @type {string} */ selector) => body.querySelector(selector),
  });
  const page = new EventTarget();
  const globals = {
    document,
    ...createAddress(),
    matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
    scrollTo() {},
    addEventListener: page.addEventListener.bind(page),
    dispatchEvent: page.dispatchEvent.bind(page),
  };
  for (const [name, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }
  return body;
}

/** The fake page seen through the types of the views. @param {unknown} element */
export const asFake = (element) => /** @type {FakeElement} */ (element);

/** Finds a button by its text or its accessible name. @param {FakeElement} root @param {string} label */
export function buttonNamed(root, label) {
  const found = root
    .all()
    .find(
      (element) =>
        element.tag === 'button' &&
        (element.textContent.trim() === label || element.attributes.get('aria-label') === label),
    );
  if (!found) throw new Error(`No button "${label}" in: ${root.textContent}`);
  return found;
}
