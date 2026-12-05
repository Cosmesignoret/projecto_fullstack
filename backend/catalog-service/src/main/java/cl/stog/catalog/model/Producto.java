package cl.stog.catalog.model;

import jakarta.persistence.*;

@Entity
@Table(name = "producto")
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String codigo;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(length = 500)
    private String descripcion;

    @Column(nullable = false)
    private Long precio;

    @Column(nullable = false)
    private Integer stock;

    @Column(name = "stock_critico")
    private Integer stockCritico;

    // Relación N:1 con categoria (columna categoria_id con llave foránea)
    @ManyToOne(optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @Column(length = 255)
    private String imagen;

    @Column(name = "en_oferta", nullable = false)
    private boolean enOferta;

    @Column(name = "precio_oferta")
    private Long precioOferta;

    protected Producto() {
    }

    public Producto(String codigo, String nombre, Categoria categoria) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.categoria = categoria;
    }

    // Precio que se cobra: el de oferta si el producto está en oferta
    public long precioVigente() {
        return enOferta && precioOferta != null ? precioOferta : precio;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public Long getPrecio() { return precio; }
    public Integer getStock() { return stock; }
    public Integer getStockCritico() { return stockCritico; }
    public Categoria getCategoria() { return categoria; }
    public String getImagen() { return imagen; }
    public boolean isEnOferta() { return enOferta; }
    public Long getPrecioOferta() { return precioOferta; }

    public void setCodigo(String codigo) { this.codigo = codigo; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public void setPrecio(Long precio) { this.precio = precio; }
    public void setStock(Integer stock) { this.stock = stock; }
    public void setStockCritico(Integer stockCritico) { this.stockCritico = stockCritico; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public void setImagen(String imagen) { this.imagen = imagen; }
    public void setEnOferta(boolean enOferta) { this.enOferta = enOferta; }
    public void setPrecioOferta(Long precioOferta) { this.precioOferta = precioOferta; }
}
