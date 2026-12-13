const initialKey = '9999'

Page({
  data: {
    statusBarHeight: 0,
    isDbdtiLocked: null,
    digits: [0, 1, 2, 3].map(id => ({ id, value: '' })),
    stages: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]
  },

  onLoad() {
    const windowInfo = wx.getWindowInfo
      ? wx.getWindowInfo()
      : wx.getSystemInfoSync()
    this.setData({ statusBarHeight: windowInfo.statusBarHeight || 0 })
  },

  onShow() {
    this.loadLockState()
  },

  async loadLockState() {
    try {
      const response = await wx.cloud.callFunction({
        name: 'saveUser',
        data: { action: 'check' }
      })
      if (!response.result || typeof response.result.isDbdtiLocked !== 'boolean') {
        throw new Error('锁状态查询结果无效')
      }
      this.setData({ isDbdtiLocked: response.result.isDbdtiLocked })
    } catch (error) {
      console.error('读取关卡状态失败', error)
      wx.showToast({ title: '关卡状态加载失败', icon: 'none' })
    }
  },

  onDigitInput(event) {
    const index = Number(event.currentTarget.dataset.index)
    const value = String(event.detail.value || '').replace(/\D/g, '').slice(0, 1)
    const digits = this.data.digits.slice()
    digits[index] = { id: index, value }
    this.setData({ digits })
    return value
  },

  onConfirmKey() {
    const isCorrect = this.data.digits.map(digit => digit.value).join('') === initialKey
    wx.showModal({
      title: '提示',
      content: isCorrect ? '输入正确！' : '输入错误！',
      showCancel: false
    })
  },

  onStageTap(event) {
    const index = Number(event.currentTarget.dataset.index)
    if (index === 0) {
      if (this.data.isDbdtiLocked === false) {
        wx.navigateTo({ url: '/pages/dbdtiPage/dbdtiPage' })
        return
      }
      if (this.data.isDbdtiLocked !== true) return
      wx.vibrateShort({ type: 'light' })
      wx.showModal({
        title: '提示',
        content: '是否进入解密关卡？',
        confirmText: '进入',
        cancelText: '离开',
        success: result => {
          if (result.confirm) {
            wx.navigateTo({ url: '/pages/dbdtiUnlockPage/dbdtiUnlockPage' })
          }
        }
      })
      return
    }

    wx.showModal({
      title: '提示',
      content: '前面的区域以后再探索吧!',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  onExploreClue() {
    wx.navigateTo({ url: '/pages/dbdtiUnlockPage/dbdtiUnlockPage' })
  }
})
