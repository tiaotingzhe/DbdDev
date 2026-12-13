Component({
  properties: {
    shape: { type: String, value: 'rounded' },
    size: { type: String, value: '200rpx' },
    width: { type: String, value: '640rpx' },
    expandOnLongPress: { type: Boolean, value: false },
    pulse: { type: Boolean, value: false }
  },
  data: {
    expanded: false,
    expansionScale: 1,
    pressing: false,
    collapsing: false
  },
  lifetimes: {
    detached() {
      if (this.collapseTimer) clearTimeout(this.collapseTimer)
    }
  },
  methods: {
    expand() {
      this.onLongPress()
    },

    collapse() {
      this.pressActive = false
      if (this.data.expanded) {
        this.setData({ expanded: false, pressing: false, collapsing: true })
        if (this.collapseTimer) clearTimeout(this.collapseTimer)
        this.collapseTimer = setTimeout(() => {
          this.setData({ collapsing: false })
          this.collapseTimer = null
        }, 750)
      } else if (this.data.pressing) {
        this.setData({ pressing: false })
      }
    },

    onTouchEnd() {
      this.collapse()
    },

    onLongPress() {
      if (!this.properties.expandOnLongPress || this.properties.shape !== 'circle' || this.pressActive) return
      this.pressActive = true
      if (this.collapseTimer) clearTimeout(this.collapseTimer)
      this.setData({ pressing: true, collapsing: false })

      this.createSelectorQuery().select('.glass-surface').boundingClientRect(rect => {
        if (!this.pressActive || !rect || !rect.width) return
        const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
        const corners = [
          [0, 0], [info.windowWidth, 0],
          [0, info.windowHeight], [info.windowWidth, info.windowHeight]
        ]
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        const radius = Math.max(...corners.map(([x, y]) => Math.hypot(x - centerX, y - centerY)))
        this.setData({ expanded: true, expansionScale: radius * 2 / rect.width + 0.1 })
      }).exec()
    }
  }
})
