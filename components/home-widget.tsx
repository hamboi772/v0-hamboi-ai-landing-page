"use client"

import { Component, type ReactNode } from "react"

// Keep a browser-specific failure in an optional widget local to that widget.
export class HomeWidget extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
