import { spaceTypeLabel } from "@/lib/helpers/spaceTypeHelper";
import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { Space, SpaceApi } from "@/types/Space";
import {
  displayValue,
  formatCatalogDate,
  getGoogleMapsUrl,
  getAvailabilityDate,
  getViewType,
  hasLights,
  isAvailable,
  isOccupied,
  resolveSpaceImageUrl,
} from "@/lib/catalog/catalogHelpers";

export type CatalogSpace = SpaceApi | Space;

const COLORS = {
  ink: "#18152E",
  muted: "#6F7188",
  purple: "#7417EF",
  violet: "#4A32F0",
  orange: "#FF7B31",
  paper: "#F7F7FC",
  line: "#E7E5F2",
  green: "#087742",
};

const styles = StyleSheet.create({
  coverPage: {
    position: "relative",
    padding: 44,
    color: "#FFFFFF",
    backgroundColor: "#1A153D",
  },
  coverGlowTop: {
    position: "absolute",
    width: 310,
    height: 310,
    top: -150,
    right: -110,
    borderRadius: 155,
    backgroundColor: "#5B356F",
  },
  coverGlowBottom: {
    position: "absolute",
    width: 290,
    height: 290,
    bottom: -145,
    left: -145,
    borderRadius: 145,
    backgroundColor: "#5C16B8",
  },
  coverAccent: {
    position: "absolute",
    width: 150,
    height: 150,
    top: 70,
    right: -60,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: "#7B6A9A",
  },
  coverHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoPill: {
    width: 168,
    height: 48,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
  },
  coverLogo: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  coverYear: {
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 2.2,
    color: "#D5CFE5",
  },
  coverMain: {
    marginTop: 160,
    width: 480,
  },
  coverEyebrow: {
    marginBottom: 18,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2.4,
    color: "#C7B7FF",
  },
  coverTitle: {
    fontSize: 37,
    lineHeight: 0.98,
    fontWeight: "bold",
    letterSpacing: -1.2,
  },
  coverTitleAccent: {
    color: COLORS.orange,
  },
  coverDescription: {
    width: 390,
    marginTop: 24,
    fontSize: 13,
    lineHeight: 1.55,
    color: "#DCD9EE",
  },
  coverRule: {
    width: 66,
    height: 6,
    marginTop: 26,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
  },
  coverRulePurple: {
    width: 34,
    height: 6,
    marginTop: -6,
    marginLeft: 50,
    borderRadius: 3,
    backgroundColor: "#B71EFF",
  },
  coverFooter: {
    position: "absolute",
    left: 44,
    right: 44,
    bottom: 42,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  coverTags: {
    flexDirection: "row",
  },
  coverTag: {
    marginRight: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#766A9A",
    borderRadius: 14,
    fontSize: 7,
    color: "#EAE8F7",
  },
  coverCity: {
    textAlign: "right",
    fontSize: 15,
    fontWeight: "bold",
  },
  coverState: {
    marginTop: 2,
    textAlign: "right",
    fontSize: 8,
    fontWeight: "normal",
    color: "#C7C3DC",
  },

  catalogPage: {
    position: "relative",
    paddingHorizontal: 36,
    paddingTop: 28,
    paddingBottom: 30,
    backgroundColor: COLORS.paper,
  },
  header: {
    height: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    width: 132,
    height: 32,
    objectFit: "contain",
    objectPosition: "left center",
  },
  sheetIndex: {
    fontSize: 7,
    letterSpacing: 1.2,
    color: COLORS.muted,
  },
  heroCard: {
    marginTop: 12,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  hero: {
    position: "relative",
    height: 222,
    backgroundColor: "#DFDDE8",
  },
  heroImageBackground: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity: 0.22,
  },
  heroImageShade: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(32, 25, 71, 0.10)",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    // Mantiene la foto completa, incluidas tomas verticales.
    objectFit: "contain",
  },
  heroCaption: {
    minHeight: 54,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: "#FFFFFF",
  },
  heroMeta: {
    marginBottom: 3,
    fontSize: 8,
    color: COLORS.muted,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  contentRow: {
    height: 198,
    marginTop: 14,
    flexDirection: "row",
  },
  technicalPanel: {
    width: "64%",
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },
  locationPanel: {
    width: "33%",
    marginLeft: "3%",
    padding: 14,
    borderRadius: 14,
    color: "#FFFFFF",
    backgroundColor: "#5420BD",
  },
  sectionLabel: {
    marginBottom: 8,
    fontSize: 7,
    fontWeight: "bold",
    letterSpacing: 1.1,
    color: COLORS.purple,
  },
  technicalHeading: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  technicalId: {
    fontSize: 7,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  technicalMeta: {
    flex: 1,
    marginBottom: 8,
  },
  compactAvailability: {
    width: 104,
    flexGrow: 0,
    flexShrink: 0,
    marginLeft: 12,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  compactAvailabilityAvailable: {
    borderColor: "#A7E5C0",
    backgroundColor: "#EAFFF2",
  },
  compactAvailabilityPending: {
    borderColor: "#FFD6BE",
    backgroundColor: "#FFF1E8",
  },
  compactAvailabilityValue: {
    fontSize: 8,
    lineHeight: 1.2,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  compactAvailabilityAvailableValue: {
    width: "100%",
    fontSize: 8,
    lineHeight: 1.2,
    fontWeight: "bold",
    textAlign: "center",
    color: COLORS.green,
  },
  sectionLabelLight: {
    marginBottom: 8,
    fontSize: 7,
    fontWeight: "bold",
    letterSpacing: 1.1,
    color: "#D9CAFF",
  },
  description: {
    minHeight: 28,
    marginBottom: 8,
    fontSize: 8,
    lineHeight: 1.4,
    color: "#4E5067",
  },
  specs: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  spec: {
    width: "31.4%",
    height: 46,
    marginRight: "1.9%",
    marginBottom: 6,
    padding: 8,
    borderRadius: 9,
    backgroundColor: "#F5F3FB",
  },
  specLabel: {
    marginBottom: 4,
    fontSize: 5.5,
    letterSpacing: 0.5,
    color: "#85859A",
  },
  specValue: {
    fontSize: 8,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  locationTitle: {
    marginBottom: 6,
    fontSize: 13,
    fontWeight: "bold",
  },
  coordinates: {
    fontSize: 8,
    lineHeight: 1.5,
    color: "#DDD6F5",
  },
  qrRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  qr: {
    width: 48,
    height: 48,
    padding: 3,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
  },
  qrCopy: {
    flex: 1,
    marginLeft: 8,
    fontSize: 7,
    lineHeight: 1.35,
    color: "#E9E4FA",
  },
  mapLink: {
    marginTop: 8,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 7,
    textAlign: "center",
    fontSize: 7,
    fontWeight: "bold",
    color: "#5420BD",
    backgroundColor: "#FFFFFF",
    textDecoration: "none",
  },
  galleryRow: {
    height: 125,
    marginTop: 14,
    flexDirection: "row",
  },
  galleryImages: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignContent: "space-between",
  },
  galleryImageCard: {
    height: "100%",
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#DFDDE8",
  },
  galleryImageBackground: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity: 0.2,
  },
  galleryImageShade: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(32, 25, 71, 0.08)",
  },
  galleryImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  valueLabel: {
    marginBottom: 6,
    fontSize: 6.5,
    fontWeight: "bold",
    letterSpacing: 1,
    color: "#C94E0A",
  },
  valuePrice: {
    marginBottom: 10,
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  valueTitle: {
    marginBottom: 6,
    fontSize: 11,
    lineHeight: 1.15,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  valueCopy: {
    fontSize: 7,
    lineHeight: 1.4,
    color: "#6E4B39",
  },
  footer: {
    position: "absolute",
    left: 36,
    right: 36,
    bottom: 18,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#DEDDEA",
  },
  footerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerColumnLeft: {
    width: "53%",
  },
  footerColumnRight: {
    width: "43%",
  },
  footerItem: {
    minHeight: 21,
    flexDirection: "row",
    alignItems: "center",
  },
  footerIcon: {
    width: 16,
    height: 16,
    marginRight: 9,
    objectFit: "contain",
  },
  footerText: {
    fontSize: 9.5,
    lineHeight: 1.15,
    color: "#2E2A6D",
    textDecoration: "none",
  },
  footerEmail: {
    fontSize: 9.5,
    lineHeight: 1.15,
    color: "#2E2A6D",
    textDecoration: "none",
  },
  footerBrand: {
    marginTop: 4,
    textAlign: "right",
    fontSize: 7.5,
    fontWeight: "bold",
    letterSpacing: 1,
    color: "#4420A3",
  },
});

function getCatalogImages(space: CatalogSpace) {
  const urls = (space.images ?? [])
    .map((image) => resolveSpaceImageUrl(image.path))
    .filter((value): value is string => Boolean(value));

  return {
    main: urls[0] ?? `${window.location.origin}/img/img1.png`,
    gallery: urls.slice(1, 4),
  };
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.spec}>
      <Text style={styles.specLabel}>{label.toUpperCase()}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  );
}

function CatalogGalleryImage({ image, width }: { image: string; width: string }) {
  return (
    <View style={[styles.galleryImageCard, { width }]}>
      <Image src={image} style={styles.galleryImageBackground} />
      <View style={styles.galleryImageShade} />
      <Image src={image} style={styles.galleryImage} />
    </View>
  );
}

export function SpacesCatalogDocument({
  spaces,
  enableMapLinks = true,
}: {
  spaces: CatalogSpace[];
  enableMapLinks?: boolean;
}) {
  const year = new Date().getFullYear();
  const logoUrl = `${window.location.origin}/img/logo.png`;

  return (
    <Document title={`Catálogo de espacios ${year}`} author="Impactos Espectaculares">
      <Page size="A4" style={styles.coverPage}>
        <View style={styles.coverGlowTop} />
        <View style={styles.coverGlowBottom} />
        <View style={styles.coverAccent} />

        <View style={styles.coverHeader}>
          <View style={styles.logoPill}>
            <Image src={logoUrl} style={styles.coverLogo} />
          </View>
          <Text style={styles.coverYear}>EDICIÓN {year}</Text>
        </View>

        <View style={styles.coverMain}>
          <Text style={styles.coverEyebrow}>CATÁLOGO COMERCIAL</Text>
          <Text style={styles.coverTitle}>ESPACIOS QUE</Text>
          <Text style={[styles.coverTitle, styles.coverTitleAccent]}>HACEN IMPACTO</Text>
          <Text style={styles.coverDescription}>
            Ubicaciones estratégicas para conectar marcas con miles de personas todos los días.
          </Text>
          <View style={styles.coverRule} />
          <View style={styles.coverRulePurple} />
        </View>

        <View style={styles.coverFooter}>
          <View style={styles.coverTags}>
            <Text style={styles.coverTag}>Carteleras</Text>
            <Text style={styles.coverTag}>Espectaculares</Text>
            <Text style={styles.coverTag}>Publicidad exterior</Text>
          </View>
          <View>
            <Text style={styles.coverCity}>Mérida</Text>
            <Text style={styles.coverState}>Yucatán, México</Text>
          </View>
        </View>
      </Page>

      {spaces.map((space, index) => {
        const catalogImages = getCatalogImages(space);
        const googleMapsUrl = getGoogleMapsUrl(space);
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(googleMapsUrl)}`;
        const latitude = displayValue(space.latitude);
        const longitude = displayValue(space.longitude);
        const available = isAvailable(space);
        const availableFrom = getAvailabilityDate(space);
        const availabilityDate = formatCatalogDate(
          availableFrom,
          available ? "Disponible ahora" : "Por confirmar"
        );
        const blockedUntil = formatCatalogDate(space.blocked_until, "Por confirmar");
        const availability = available
          ? "Disponible"
          : isOccupied(space) && availableFrom
            ? `Disponible a partir de ${availabilityDate}`
            : space.blocked_until
              ? `Bloqueado hasta ${blockedUntil}`
              : "Consultar disponibilidad";

        return (
          <Page key={space.id} size="A4" style={styles.catalogPage}>
            <View style={styles.header}>
              <Image src={logoUrl} style={styles.logo} />
              <Text style={styles.sheetIndex}>
                FICHA DE ESPACIO · {String(index + 1).padStart(2, "0")} / {year}
              </Text>
            </View>

            <View style={styles.heroCard}>
              <View style={styles.hero}>
                <Image src={catalogImages.main} style={styles.heroImageBackground} />
                <View style={styles.heroImageShade} />
                <Image src={catalogImages.main} style={styles.heroImage} />
              </View>
              <View style={styles.heroCaption}>
                <Text style={styles.heroMeta}>{displayValue(spaceTypeLabel(space.type, space.subtype), "Espacio publicitario")} · Mérida, Yucatán</Text>
                <Text style={styles.heroTitle}>{displayValue(space.title, "Espacio sin título")}</Text>
              </View>
            </View>

            <View style={styles.contentRow}>
              <View style={styles.technicalPanel}>
                <View style={styles.technicalHeading}>
                  <View style={styles.technicalMeta}>
                    <Text style={styles.sectionLabel}>FICHA TÉCNICA</Text>
                    <Text style={styles.technicalId}>ID {displayValue(space.assigned_id, String(space.id))}</Text>
                  </View>
                  <View style={[
                    styles.compactAvailability,
                    available ? styles.compactAvailabilityAvailable : styles.compactAvailabilityPending,
                  ]}>
                    <Text style={available ? styles.compactAvailabilityAvailableValue : styles.compactAvailabilityValue}>
                      {availability}
                    </Text>
                  </View>
                </View>
                <Text style={styles.description}>{displayValue(space.description, "Descripción no disponible.")}</Text>
                <View style={styles.specs}>
                  <Spec label="Dimensiones" value={`${displayValue(space.width_m)} × ${displayValue(space.height_m)} m`} />
                  <Spec label="Caras" value={displayValue(space.faces)} />
                  <Spec label="Tipo" value={displayValue(spaceTypeLabel(space.type, space.subtype))} />
                  <Spec label="Tipo de vista" value={displayValue(getViewType(space))} />
                  <Spec label="Nivel" value={displayValue(space.socioeconomic_level)} />
                  <Spec label="Iluminación" value={hasLights(space.has_lights) ? "Sí" : "No"} />
                </View>
              </View>

              <View style={styles.locationPanel}>
                <Text style={styles.sectionLabelLight}>UBICACIÓN</Text>
                <Text style={styles.locationTitle}>Mérida, Yucatán</Text>
                {/* La valla móvil no tiene coordenadas: sin QR ni liga al mapa. */}
                {space.latitude == null || space.longitude == null ? (
                  <Text style={styles.coordinates}>Ubicación móvil</Text>
                ) : (
                <>
                <Text style={styles.coordinates}>{latitude}{"\n"}{longitude}</Text>
                <View style={styles.qrRow}>
                  <Image src={qrUrl} style={styles.qr} />
                  <Text style={styles.qrCopy}>Escanea para consultar la ubicación exacta.</Text>
                </View>
                {enableMapLinks ? (
                  <Link src={googleMapsUrl} style={styles.mapLink}>Abrir en Google Maps →</Link>
                ) : (
                  <Text style={styles.mapLink}>Abrir en Google Maps →</Text>
                )}
                </>
                )}
              </View>
            </View>

            <View style={styles.galleryRow}>
              <View style={styles.galleryImages}>
                {catalogImages.gallery.length > 0 ? (
                  catalogImages.gallery.map((image, imageIndex) => (
                    <CatalogGalleryImage
                      key={`${space.id}-${imageIndex}`}
                      image={image}
                      width={
                        catalogImages.gallery.length === 1
                          ? "100%"
                          : catalogImages.gallery.length === 2
                            ? "49%"
                            : "32%"
                      }
                    />
                  ))
                ) : (
                  <CatalogGalleryImage image={catalogImages.main} width="100%" />
                )}
              </View>

            </View>

            <View style={styles.footer}>
              <View style={styles.footerContent}>
                <View style={styles.footerColumnLeft}>
                  <Link
                    src="https://www.facebook.com/impactosespectaculares"
                    style={styles.footerItem}
                  >
                    <Image
                      src={`${window.location.origin}/img/icons/facebook.png`}
                      style={styles.footerIcon}
                    />
                    <Text style={styles.footerText}>Impactos Espectaculares</Text>
                  </Link>
                  <Link
                    src="https://www.impactosespectaculares.com.mx/"
                    style={styles.footerItem}
                  >
                    <Image
                      src={`${window.location.origin}/img/icons/web.png`}
                      style={styles.footerIcon}
                    />
                    <Text style={styles.footerText}>www.impactosespectaculares.com.mx</Text>
                  </Link>
                  <Link
                    src="mailto:gguendulainf@hotmail.com"
                    style={styles.footerItem}
                  >
                    <Image
                      src={`${window.location.origin}/img/icons/email.png`}
                      style={styles.footerIcon}
                    />
                    <Text style={styles.footerText}>gguendulainf@hotmail.com</Text>
                  </Link>
                  <Link
                    src="mailto:gguendulainf@impactosespectaculares.com.mx"
                    style={styles.footerItem}
                  >
                    <Image
                      src={`${window.location.origin}/img/icons/email.png`}
                      style={styles.footerIcon}
                    />
                    <Text style={styles.footerEmail}>gguendulainf@impactosespectaculares.com.mx</Text>
                  </Link>
                </View>

                <View style={styles.footerColumnRight}>
                  <View style={styles.footerItem}>
                    <Image
                      src={`${window.location.origin}/img/icons/phone.png`}
                      style={styles.footerIcon}
                    />
                    <Text style={styles.footerText}>
                      <Link src="tel:+529992859253" style={styles.footerText}>
                        999 285 92 53
                      </Link>
                      {" / "}
                      <Link src="tel:+529993170098" style={styles.footerText}>
                        999 317 00 98
                      </Link>
                    </Text>
                  </View>
                  <View style={styles.footerItem}>
                    <Image
                      src={`${window.location.origin}/img/icons/mobile.png`}
                      style={styles.footerIcon}
                    />
                    <Text style={styles.footerText}>
                      <Link src="tel:+529991276865" style={styles.footerText}>
                        999 1 27 68 65
                      </Link>
                      {" / "}
                      <Link src="tel:+529991273156" style={styles.footerText}>
                        999 1 27 31 56
                      </Link>
                    </Text>
                  </View>
                </View>
              </View>
              <Text style={styles.footerBrand}>IMPACTOS ESPECTACULARES</Text>
            </View>
          </Page>
        );
      })}
    </Document>
  );
}
