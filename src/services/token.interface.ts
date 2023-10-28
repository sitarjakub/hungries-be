export enum TokenType {
    access = 'ACCESS',
    refresh = 'REFRESH',
}

export interface IDecodedToken {
    userId: string
    type: TokenType
    exp: number
}
