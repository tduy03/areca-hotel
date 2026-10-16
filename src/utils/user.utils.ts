export class UserUtils {
  static getFullName = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return ''
    return [firstName, lastName].join(' ')
  }

  static getFirstCharacterOfName = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return ''

    const words = this.getFullName(firstName, lastName).split(' ')
    const firstCharacters = words.map((word) => word[0])
    return firstCharacters.join('')
  }
}
