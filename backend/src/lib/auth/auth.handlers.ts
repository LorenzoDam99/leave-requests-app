import './local/local-strategy' //9) importo questo file nell'app.ts
import  './jwt/jwt-strategy'//11) aggiungo l'import della strategia del jwt, poi creerò il file auth.middleware che
                            // userò nel cart item router

import { User as iUser } from '../../api/user/user.entity'

declare global {
    namespace Express{
        interface User extends iUser {} //sovrascrivo la classe vuota di express User con quella nostra IUser
    }
}