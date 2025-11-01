const crypto = require('crypto');

class Encryption {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.secretKey = process.env.ENCRYPTION_KEY || 'default-secret-key-32-chars-long';
    this.keyLength = 32;
    this.ivLength = 16;
    this.tagLength = 16;
  }

  // 加密数据
  encrypt(text) {
    try {
      const iv = crypto.randomBytes(this.ivLength);
      const cipher = crypto.createCipher(this.algorithm, this.secretKey);
      cipher.setAAD(Buffer.from('filial-diary', 'utf8'));

      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const tag = cipher.getAuthTag();

      return {
        encrypted,
        iv: iv.toString('hex'),
        tag: tag.toString('hex')
      };
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('数据加密失败');
    }
  }

  // 解密数据
  decrypt(encryptedData) {
    try {
      const { encrypted, iv, tag } = encryptedData;
      const decipher = crypto.createDecipher(this.algorithm, this.secretKey);

      decipher.setAAD(Buffer.from('filial-diary', 'utf8'));
      decipher.setAuthTag(Buffer.from(tag, 'hex'));

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('数据解密失败');
    }
  }

  // 加密手机号
  encryptPhone(phone) {
    if (!phone) return phone;
    const encrypted = this.encrypt(phone);
    return `${encrypted.iv}:${encrypted.tag}:${encrypted.encrypted}`;
  }

  // 解密手机号
  decryptPhone(encryptedPhone) {
    if (!encryptedPhone || !encryptedPhone.includes(':')) {
      return encryptedPhone;
    }

    try {
      const [iv, tag, encrypted] = encryptedPhone.split(':');
      return this.decrypt({ iv, tag, encrypted });
    } catch (error) {
      console.error('Phone decryption error:', error);
      return encryptedPhone;
    }
  }

  // 生成哈希值
  hash(text) {
    return crypto.createHash('sha256').update(text).digest('hex');
  }

  // 生成随机字符串
  generateRandomString(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }
}

module.exports = new Encryption();