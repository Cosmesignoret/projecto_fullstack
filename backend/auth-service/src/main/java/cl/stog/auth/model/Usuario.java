package cl.stog.auth.model;

import jakarta.persistence.*;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String correo;

    // Hash BCrypt, nunca la contraseña en texto plano
    @Column(name = "contrasena_hash", nullable = false)
    private String contrasenaHash;

    @Column(nullable = false, length = 20)
    private String rol;

    @Column(nullable = false, length = 50)
    private String nombre;

    @Column(nullable = false, length = 100)
    private String apellidos;

    @Column(length = 9)
    private String run;

    private Integer edad;

    @Column(length = 300)
    private String calle;

    @Column(length = 50)
    private String departamento;

    @Column(length = 100)
    private String region;

    @Column(length = 100)
    private String comuna;

    protected Usuario() {
    }

    public Usuario(String correo, String contrasenaHash, String rol, String nombre, String apellidos) {
        this.correo = correo;
        this.contrasenaHash = contrasenaHash;
        this.rol = rol;
        this.nombre = nombre;
        this.apellidos = apellidos;
    }

    public void actualizarDatos(String correo, String rol, String nombre, String apellidos, String run, Integer edad,
                                String calle, String departamento, String region, String comuna) {
        this.correo = correo;
        this.rol = rol;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.run = run;
        this.edad = edad;
        this.calle = calle;
        this.departamento = departamento;
        this.region = region;
        this.comuna = comuna;
    }

    public Long getId() { return id; }
    public String getCorreo() { return correo; }
    public String getContrasenaHash() { return contrasenaHash; }
    public String getRol() { return rol; }
    public String getNombre() { return nombre; }
    public String getApellidos() { return apellidos; }
    public String getRun() { return run; }
    public Integer getEdad() { return edad; }
    public String getCalle() { return calle; }
    public String getDepartamento() { return departamento; }
    public String getRegion() { return region; }
    public String getComuna() { return comuna; }

    public void setContrasenaHash(String contrasenaHash) { this.contrasenaHash = contrasenaHash; }
    public void setCorreo(String correo) { this.correo = correo; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }
}
