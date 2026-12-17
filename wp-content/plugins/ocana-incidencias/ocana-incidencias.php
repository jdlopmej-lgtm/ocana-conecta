<?php
/**
 * Plugin Name: Ocaña Conecta - Gestión de Incidencias
 * Description: Registra el CPT 'incidencia', metadatos, soporte multimedia en API REST y CORS.
 * Version: 2.1
 * Author: José David López Mejías
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// 1. Registrar el Custom Post Type 'incidencia' con soporte para 'thumbnail'
function ocana_registrar_cpt_incidencia() {
    $args = array(
        'labels' => array(
            'name'          => 'Incidencias',
            'singular_name' => 'Incidencia',
            'add_new_item'  => 'Añadir nueva incidencia',
            'edit_item'     => 'Editar incidencia',
        ),
        'public'       => true,
        'show_in_rest' => true,
        'rest_base'    => 'incidencias',
        'supports'     => array( 'title', 'editor', 'thumbnail', 'custom-fields' ),
        'menu_icon'    => 'dashicons-warning',
    );
    register_post_type( 'incidencia', $args );
}
add_action( 'init', 'ocana_registrar_cpt_incidencia' );

// 2. Registrar metadatos personalizados y exponer la URL de la imagen en la API REST
function ocana_registrar_metadatos_incidencia() {
    $campos = array(
        'categoria' => 'Categoría de la incidencia',
        'ubicacion' => 'Ubicación o dirección en Ocaña',
        'estado'    => 'Estado de resolución (Pendiente, En proceso, Resuelta)',
    );

    foreach ( $campos as $campo => $descripcion ) {
        register_post_meta( 'incidencia', $campo, array(
            'type'              => 'string',
            'description'       => $descripcion,
            'single'            => true,
            'show_in_rest'      => true,
            'default'           => ( $campo === 'estado' ) ? 'Pendiente' : '',
            'sanitize_callback' => 'sanitize_text_field',
        ) );
    }

    // Exponer directamente la URL de la imagen destacada en el JSON
    register_rest_field( 'incidencia', 'imagen_url', array(
        'get_callback' => function( $post_arr ) {
            $img_id = get_post_thumbnail_id( $post_arr['id'] );
            return $img_id ? wp_get_attachment_image_url( $img_id, 'medium_large' ) : null;
        },
        'schema' => array(
            'description' => 'URL de la fotografía adjunta',
            'type'        => 'string',
        ),
    ) );
}
add_action( 'init', 'ocana_registrar_metadatos_incidencia' );

// 3. Configurar cabeceras CORS (incluyendo Content-Disposition para subida de archivos)
function ocana_configurar_cors() {
    remove_filter( 'rest_pre_serve_request', 'rest_send_cors_headers' );
    add_filter( 'rest_pre_serve_request', function( $value ) {
        header( 'Access-Control-Allow-Origin: *' );
        header( 'Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS' );
        header( 'Access-Control-Allow-Credentials: true' );
        header( 'Access-Control-Allow-Headers: Authorization, Content-Type, Content-Disposition, X-WP-Nonce' );

        if ( 'OPTIONS' === $_SERVER['REQUEST_METHOD'] ) {
            status_header( 200 );
            exit();
        }
        return $value;
    });
}
add_action( 'rest_api_init', 'ocana_configurar_cors', 15 );

// 4. Habilitar Contraseñas de Aplicación en entorno HTTP local
add_filter( 'wp_is_application_passwords_available', '__return_true' );
// 5. Caja visual en la columna lateral derecha para gestionar el estado y datos
function ocana_agregar_metabox_gestion() {
    add_meta_box(
        'ocana_datos_incidencia',
        'Gestión Municipal de Ocaña',
        'ocana_renderizar_metabox',
        'incidencia',
        'side',   // Coloca el panel en la barra lateral derecha
        'high'    // Prioridad alta para que aparezca arriba del todo
    );
}
add_action( 'add_meta_boxes', 'ocana_agregar_metabox_gestion' );

function ocana_renderizar_metabox( $post ) {
    $estado    = get_post_meta( $post->ID, 'estado', true ) ?: 'Pendiente';
    $categoria = get_post_meta( $post->ID, 'categoria', true );
    $ubicacion = get_post_meta( $post->ID, 'ubicacion', true );
    wp_nonce_field( 'ocana_guardar_metabox', 'ocana_nonce' );
    ?>
    <div style="margin-bottom: 12px;">
        <label for="ocana_estado" style="display:block; font-weight:600; margin-bottom:4px;">Estado de resolución:</label>
        <select name="ocana_estado" id="ocana_estado" style="width:100%; padding:6px; border-radius:4px;">
            <option value="Pendiente" <?php selected( $estado, 'Pendiente' ); ?>>🟡 Pendiente</option>
            <option value="En proceso" <?php selected( $estado, 'En proceso' ); ?>>🔵 En proceso</option>
            <option value="Resuelta" <?php selected( $estado, 'Resuelta' ); ?>>🟢 Resuelta</option>
        </select>
    </div>
    <div style="margin-bottom: 12px;">
        <label for="ocana_categoria" style="display:block; font-weight:600; margin-bottom:4px;">Categoría:</label>
        <input type="text" name="ocana_categoria" id="ocana_categoria" value="<?php echo esc_attr( $categoria ); ?>" style="width:100%; padding:6px; border-radius:4px;">
    </div>
    <div style="margin-bottom: 8px;">
        <label for="ocana_ubicacion" style="display:block; font-weight:600; margin-bottom:4px;">Ubicación:</label>
        <input type="text" name="ocana_ubicacion" id="ocana_ubicacion" value="<?php echo esc_attr( $ubicacion ); ?>" style="width:100%; padding:6px; border-radius:4px;">
    </div>
    <?php
}

function ocana_guardar_metabox( $post_id ) {
    if ( ! isset( $_POST['ocana_nonce'] ) || ! wp_verify_nonce( $_POST['ocana_nonce'], 'ocana_guardar_metabox' ) ) {
        return;
    }
    if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
        return;
    }
    if ( isset( $_POST['ocana_estado'] ) ) {
        update_post_meta( $post_id, 'estado', sanitize_text_field( $_POST['ocana_estado'] ) );
    }
    if ( isset( $_POST['ocana_categoria'] ) ) {
        update_post_meta( $post_id, 'categoria', sanitize_text_field( $_POST['ocana_categoria'] ) );
    }
    if ( isset( $_POST['ocana_ubicacion'] ) ) {
        update_post_meta( $post_id, 'ubicacion', sanitize_text_field( $_POST['ocana_ubicacion'] ) );
    }
}
add_action( 'save_post_incidencia', 'ocana_guardar_metabox' );
// 6. Usar el editor clásico en 'incidencia' para respetar el panel lateral derecho
add_filter( 'use_block_editor_for_post_type', function( $use_block_editor, $post_type ) {
    if ( 'incidencia' === $post_type ) {
        return false;
    }
    return $use_block_editor;
}, 10, 2 );