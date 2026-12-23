# VPS Contabo

> **Última actualización:** 2026-12-21  
> **Regla:** cero contraseñas, tokens o llaves privadas. Solo nombres de referencia al gestor de contraseñas.

## Para qué sirve
Servidor principal donde corren Coolify, MeTeacher (frontend, admin y backend) y 2 instancias de Supabase.

## Datos generales (no sensibles)
- **Instancia:** `vmi2925537` (ID `202925537`, `vmi2925537.contaboserver.net`, región `EU`)
- **IPv4:** `144.91.73.96`
- **Specs:** 4 vCPU, 8 GB RAM, 150 GB SSD, Swap `4 GB` (`/swapfile`, `vm.swappiness=10`)
- **SO:** Ubuntu 24.04.3 LTS
- **Servicios activos:** Coolify (`coolify`, `coolify-proxy`), MeTeacher (`meteacher.org`, `www.meteacher.org`, `hq-panel.meteacher.org`, `api.meteacher.org`), `supabase-zv`, `supabase-cuztomizate`, `minio-community-edition`, Postgres interno (`5432`/`5433`)
- **Credenciales:** llave SSH local `~/.ssh/id_ed25519_meteacher` (respaldo de emergencia VNC en panel Contabo: `144.91.69.187:63158`; claves en Contabo → Secretos)

## Configuración de seguridad aplicada (2026-12-21)
1. **SSH endurecido** (`/etc/ssh/sshd_config.d/00-hardening.conf`): `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitRootLogin prohibit-password`, `PubkeyAuthentication yes`.
2. **Alias local SSH** (`~/.ssh/config`): `meteacher-vps` → `root@144.91.73.96`.
3. **Swap 4 GB:** `/swapfile` en `/etc/fstab` + `/etc/sysctl.d/99-swap.conf` (`vm.swappiness=10`).
4. **Firewall UFW (Ubuntu):** activo en arranque, política `deny incoming` / `allow outgoing`. Permitidos: `22/tcp`, `80/tcp`, `443/tcp`, `443/udp`, `8000/tcp`, `6001/tcp`, `6002/tcp`.
5. **Firewall Contabo Cloud (`meteacher-vps-fw`):** activo y asignado a `vmi2925537`. Entrada permitida (`Cualquiera`): `22/tcp`, `80/tcp`, `443/tcp`, `443/udp`, `8000/tcp`, `6001/tcp`, `6002/tcp`; resto `DROP`. Salida permitida.

## Comandos frecuentes
```bash
# Entrar desde PC (PowerShell)
ssh meteacher-vps

# Ver estado de contenedores, memoria y firewall
docker ps --format "table {{.Names}}\t{{.Status}}"
free -h
ufw status numbered

# Probar API
curl -I https://api.meteacher.org/api/ping/
```

## Si algo falla (diagnóstico rápido)
- **Puertos bloqueados desde afuera (esperado):** `5432`, `5433`, `8081`, `3389`. Si algún día necesitas acceso externo, abrir temporalmente en Contabo (`meteacher-vps-fw`).
- **`supabase-edge-functions-xwc0kwosc8c4skggc80s88oo` sale `unhealthy`:** falsa alarma; el router arranca bien, solo falta `wget` dentro de la imagen para el healthcheck.
- **Sin acceso SSH:** entrar por VNC desde el panel de Contabo (`vmi2925537`).
