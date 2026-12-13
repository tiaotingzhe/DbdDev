Page({
  data: {
    statusBarHeight: 0
  },

  onLoad() {
    const windowInfo = wx.getWindowInfo
      ? wx.getWindowInfo()
      : wx.getSystemInfoSync()

    this.setData({
      statusBarHeight: windowInfo.statusBarHeight || 0
    })
  }
})
