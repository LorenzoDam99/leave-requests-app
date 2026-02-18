import { inject } from "@angular/core";
import { JwtService } from "../services/jwt.service";
import { HttpHandlerFn, HttpRequest } from "@angular/common/http";

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {

  const authTokens = inject(JwtService).getToken();
  if (authTokens?.token) {
    const newReq = req.clone({
      setHeaders: { Authorization: `Bearer ${authTokens.token}` },
    });
    return next(newReq);
  }
    return next(req);

}
