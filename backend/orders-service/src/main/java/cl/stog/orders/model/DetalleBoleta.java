package cl.stog.orders.model;

import jakarta.persistence.*;

@Entity
@Table(name = "detalle_boleta")
public class DetalleBoleta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "boleta_id", nullable = false)
    private Boleta boleta;

    // Referencia lógica al producto de catalog-service. Nombre y precio se copian para que la boleta
    // no cambie si después se edita o elimina el producto.
    @Column(name = "producto_id", nullable = false)
    private Long productoId;

    @Column(name = "nombre_producto", nullable = false, length = 100)
    private String nombreProducto;

    @Column(name = "precio_unitario", nullable = false)
    private Long precioUnitario;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(nullable = false)
    private Long subtotal;

    @Column(length = 255)
    private String imagen;

    protected DetalleBoleta() {
    }

    public DetalleBoleta(Long productoId, String nombreProducto, Long precioUnitario, Integer cantidad, String imagen) {
        this.productoId = productoId;
        this.nombreProducto = nombreProducto;
        this.precioUnitario = precioUnitario;
        this.cantidad = cantidad;
        this.subtotal = precioUnitario * cantidad;
        this.imagen = imagen;
    }

    public Long getId() { return id; }
    public Boleta getBoleta() { return boleta; }
    public Long getProductoId() { return productoId; }
    public String getNombreProducto() { return nombreProducto; }
    public Long getPrecioUnitario() { return precioUnitario; }
    public Integer getCantidad() { return cantidad; }
    public Long getSubtotal() { return subtotal; }
    public String getImagen() { return imagen; }

    void setBoleta(Boleta boleta) { this.boleta = boleta; }
}
