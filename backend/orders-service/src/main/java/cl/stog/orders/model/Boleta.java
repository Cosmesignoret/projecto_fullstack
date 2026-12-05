package cl.stog.orders.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.*;

@Entity
@Table(name = "boleta")
public class Boleta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, length = 20)
    private String numero;

    @Column(nullable = false)
    private Instant fecha;

    // Referencia lógica al usuario de auth-service (otra base de datos, por eso no hay llave foránea).
    // Queda vacía cuando compra alguien sin sesión.
    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "cliente_nombre", nullable = false, length = 100)
    private String clienteNombre;

    @Column(name = "cliente_apellidos", nullable = false, length = 100)
    private String clienteApellidos;

    @Column(name = "cliente_correo", nullable = false, length = 100)
    private String clienteCorreo;

    @Column(nullable = false, length = 300)
    private String calle;

    @Column(length = 50)
    private String departamento;

    @Column(nullable = false, length = 100)
    private String region;

    @Column(nullable = false, length = 100)
    private String comuna;

    @Column(length = 250)
    private String indicaciones;

    @Column(nullable = false)
    private Long total;

    // Relación 1:N con detalle_boleta; al guardar o borrar la boleta se guardan o borran sus detalles
    @OneToMany(mappedBy = "boleta", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<DetalleBoleta> detalles = new ArrayList<>();

    protected Boleta() {
    }

    public Boleta(Instant fecha, Long usuarioId) {
        this.fecha = fecha;
        this.usuarioId = usuarioId;
    }

    public void agregarDetalle(DetalleBoleta detalle) {
        detalle.setBoleta(this);
        detalles.add(detalle);
    }

    public void asignarCliente(String nombre, String apellidos, String correo) {
        this.clienteNombre = nombre;
        this.clienteApellidos = apellidos;
        this.clienteCorreo = correo;
    }

    public void asignarDireccion(String calle, String departamento, String region, String comuna, String indicaciones) {
        this.calle = calle;
        this.departamento = departamento;
        this.region = region;
        this.comuna = comuna;
        this.indicaciones = indicaciones;
    }

    public Long getId() { return id; }
    public String getNumero() { return numero; }
    public Instant getFecha() { return fecha; }
    public Long getUsuarioId() { return usuarioId; }
    public String getClienteNombre() { return clienteNombre; }
    public String getClienteApellidos() { return clienteApellidos; }
    public String getClienteCorreo() { return clienteCorreo; }
    public String getCalle() { return calle; }
    public String getDepartamento() { return departamento; }
    public String getRegion() { return region; }
    public String getComuna() { return comuna; }
    public String getIndicaciones() { return indicaciones; }
    public Long getTotal() { return total; }
    public List<DetalleBoleta> getDetalles() { return detalles; }

    public void setNumero(String numero) { this.numero = numero; }
    public void setTotal(Long total) { this.total = total; }
}
