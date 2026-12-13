Page({
  data: {
    statusBarHeight: 0,
    showProfile: false,
    saving: false,
    avatarUrl: '',
    nickName: ''
  },

  onLoad() {
    const windowInfo = wx.getWindowInfo
      ? wx.getWindowInfo()
      : wx.getSystemInfoSync()

    this.setData({
      statusBarHeight: windowInfo.statusBarHeight || 0
    })
  },

  onStart() {
    if (this.pendingLongPressStart || Date.now() < (this.ignoreTapUntil || 0)) return
    this.startFlow()
  },

  async startFlow() {
    if (this.data.saving) return
    this.setData({ saving: true })
    try {
      const response = await wx.cloud.callFunction({
        name: 'saveUser',
        data: { action: 'check' }
      })
      if (!response.result || typeof response.result.exists !== 'boolean') {
        throw new Error('查询结果无效')
      }
      if (response.result.exists) {
        wx.redirectTo({ url: '/pages/mainPage/mainPage' })
      } else {
        this.setData({ showProfile: true })
      }
    } catch (error) {
      console.error('查询用户记录失败', error)
      wx.showToast({ title: '查询失败，请重试', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  },

  onStartLongPress() {
    this.longPressActive = true
    const panel = this.selectComponent('.start-glass')
    if (panel) panel.expand()
  },

  onStartTouchEnd() {
    if (!this.longPressActive) return
    this.longPressActive = false
    this.ignoreTapUntil = Date.now() + 900
    this.pendingLongPressStart = true
    const panel = this.selectComponent('.start-glass')
    if (panel) panel.collapse()
    setTimeout(() => {
      this.pendingLongPressStart = false
      this.startFlow()
    }, 750)
  },

  onStartTouchCancel() {
    this.longPressActive = false
    const panel = this.selectComponent('.start-glass')
    if (panel) panel.collapse()
  },

  onChooseAvatar(event) {
    this.setData({ avatarUrl: event.detail.avatarUrl || '' })
  },

  onNickNameInput(event) {
    this.setData({ nickName: event.detail.value || '' })
  },

  async onSaveProfile() {
    if (this.data.saving) return
    const nickName = this.data.nickName.trim()
    if (!nickName || !this.data.avatarUrl) {
      wx.showToast({ title: '请选择头像并填写昵称', icon: 'none' })
      return
    }

    this.setData({ saving: true })
    try {
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.png`
      const upload = await wx.cloud.uploadFile({
        cloudPath: `user-avatars/${fileName}`,
        filePath: this.data.avatarUrl
      })
      await wx.cloud.callFunction({
        name: 'saveUser',
        data: { action: 'register', nickName, avatarFileID: upload.fileID }
      })
      wx.redirectTo({ url: '/pages/mainPage/mainPage' })
    } catch (error) {
      console.error('保存用户资料失败', error)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  },

  onDecline() {
    this.setData({ showProfile: false, avatarUrl: '', nickName: '' })
    wx.showModal({ title: '提示', content: '你不是我的兄弟，你是路人', showCancel: false })
  }
})
