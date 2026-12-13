const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function isMissingCollection(error) {
  return Number(error.errCode) === -502005 && /collection not exists|table not exist/i.test(error.errMsg || error.message || '')
}

async function findUser(users, openid) {
  try {
    const result = await users.where({ _id: openid }).limit(1).get()
    return { exists: result.data.length > 0, record: result.data[0] || null, missingCollection: false }
  } catch (error) {
    if (isMissingCollection(error)) return { exists: false, record: null, missingCollection: true }
    throw error
  }
}

exports.main = async (event = {}) => {
  const openid = cloud.getWXContext().OPENID
  if (!openid) throw new Error('无法获取当前用户身份')

  const users = db.collection('users')
  const user = await findUser(users, openid)
  if (event.action === 'check') {
    return {
      exists: user.exists,
      isDbdtiLocked: user.record ? user.record.isDbdtiLocked !== false : true
    }
  }
  if (event.action !== 'register') throw new Error('不支持的操作')

  if (user.exists) return { exists: true }
  const nickName = typeof event.nickName === 'string' ? event.nickName.trim().slice(0, 50) : ''
  const avatarFileID = event.avatarFileID
  if (!nickName || typeof avatarFileID !== 'string' || !avatarFileID.startsWith('cloud://')) {
    throw new Error('请先选择头像并填写昵称')
  }

  if (user.missingCollection) {
    try {
      await db.createCollection('users')
    } catch (error) {
      if (!/already exist|已存在/i.test(error.errMsg || error.message || '')) throw error
    }
  }

  const now = db.serverDate()
  await users.doc(openid).set({
    data: { openId: openid, nickName, avatarFileID, isDbdtiLocked: true, createdAt: now, updatedAt: now }
  })
  return { exists: true }
}
