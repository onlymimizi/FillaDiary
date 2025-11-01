const axios = require('axios');

class WeChatUtils {
  constructor() {
    this.appId = process.env.WECHAT_APP_ID;
    this.appSecret = process.env.WECHAT_APP_SECRET;
    this.apiBaseUrl = 'https://api.weixin.qq.com';
  }

  // 通过code获取openid和session_key
  async getOpenidAndSessionKey(code) {
    try {
      const url = `${this.apiBaseUrl}/sns/jscode2session`;
      const response = await axios.get(url, {
        params: {
          appid: this.appId,
          secret: this.appSecret,
          js_code: code,
          grant_type: 'authorization_code'
        }
      });

      const { openid, session_key, unionid, errcode, errmsg } = response.data;

      if (errcode) {
        throw new Error(`微信授权失败: ${errmsg}`);
      }

      return {
        openid,
        sessionKey: session_key,
        unionid
      };
    } catch (error) {
      console.error('WeChat auth error:', error);
      throw new Error('微信授权失败，请重试');
    }
  }

  // 生成小程序码
  async generateMiniProgramCode(scene, page) {
    try {
      const accessToken = await this.getAccessToken();
      const url = `${this.apiBaseUrl}/wxa/getwxacodeunlimit`;

      const response = await axios.post(url, {
        access_token: accessToken,
        scene,
        page
      }, {
        responseType: 'arraybuffer'
      });

      return response.data;
    } catch (error) {
      console.error('Generate mini program code error:', error);
      throw new Error('生成小程序码失败');
    }
  }

  // 获取access_token
  async getAccessToken() {
    try {
      const url = `${this.apiBaseUrl}/cgi-bin/token`;
      const response = await axios.get(url, {
        params: {
          grant_type: 'client_credential',
          appid: this.appId,
          secret: this.appSecret
        }
      });

      const { access_token, expires_in, errcode, errmsg } = response.data;

      if (errcode) {
        throw new Error(`获取access_token失败: ${errmsg}`);
      }

      return access_token;
    } catch (error) {
      console.error('Get access token error:', error);
      throw new Error('获取access_token失败');
    }
  }

  // 发送订阅消息
  async sendSubscribeMessage(openid, templateId, data, page = '') {
    try {
      const accessToken = await this.getAccessToken();
      const url = `${this.apiBaseUrl}/cgi-bin/message/subscribe/send`;

      const response = await axios.post(url, {
        access_token: accessToken,
        touser: openid,
        template_id: templateId,
        page,
        data,
        miniprogram_state: 'formal'
      });

      const { errcode, errmsg } = response.data;

      if (errcode) {
        throw new Error(`发送订阅消息失败: ${errmsg}`);
      }

      return true;
    } catch (error) {
      console.error('Send subscribe message error:', error);
      throw new Error('发送订阅消息失败');
    }
  }

  // 验证数据签名
  validateSignature(rawData, signature, sessionKey) {
    const crypto = require('crypto');
    const calculatedSignature = crypto
      .createHmac('sha1', sessionKey)
      .update(rawData)
      .digest('hex');

    return calculatedSignature === signature;
  }

  // 解密敏感数据
  decryptData(encryptedData, iv, sessionKey) {
    const crypto = require('crypto');

    try {
      const decipher = crypto.createDecipherGCM('aes-128-gcm', sessionKey);
      decipher.setAuthTag(Buffer.from(encryptedData.slice(-32), 'base64'));

      let decrypted = decipher.update(encryptedData.slice(0, -32), 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Decrypt data error:', error);
      throw new Error('数据解密失败');
    }
  }
}

module.exports = new WeChatUtils();