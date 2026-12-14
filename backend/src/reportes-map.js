export function mapReporte(row, { withAuthor = false } = {}) {
  const reporte = {
    id_reporte: row.id_reporte,
    titulo: row.titulo,
    foto_url: row.foto_url,
    latitud: Number(row.latitud),
    longitud: Number(row.longitud),
    direccion_ref: row.direccion_ref,
    descripcion: row.descripcion,
    estado: row.estado,
    fecha_creacion: row.fecha_creacion,
    fecha_actualizacion: row.fecha_actualizacion,
    id_usuario: row.id_usuario,
    id_admin_gestor: row.id_admin_gestor,
  };

  if (withAuthor) {
    reporte.autor = {
      id_usuario: row.id_usuario,
      nombres: row.autor_nombres,
      correo: row.autor_correo,
    };
    reporte.admin_gestor = row.id_admin_gestor
      ? { id_usuario: row.id_admin_gestor, nombres: row.gestor_nombres }
      : null;
  }

  return reporte;
}

export const REPORTE_SELECT = `
  SELECT
    r.id_reporte,
    r.id_usuario,
    r.titulo,
    r.foto_url,
    r.latitud,
    r.longitud,
    r.direccion_ref,
    r.descripcion,
    r.estado,
    r.fecha_creacion,
    r.id_admin_gestor,
    r.fecha_actualizacion,
    u.nombres AS autor_nombres,
    u.correo AS autor_correo,
    a.nombres AS gestor_nombres
  FROM reportes r
  JOIN usuarios u ON u.id_usuario = r.id_usuario
  LEFT JOIN usuarios a ON a.id_usuario = r.id_admin_gestor
`;
