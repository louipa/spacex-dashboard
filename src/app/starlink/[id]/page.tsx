"use client";
import { useOneStarlink } from "@/api/starlink/use-one-starlink";
import { Loading } from "@/components/Loading";
import { ErrorMessage } from "@/components/ErrorMessage";
import Link from "next/link";

function formatDate(dateString: string) {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    return date.toLocaleString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

function formatNumber(value: number | null, decimals: number = 2): string {
  if (value === null || value === undefined) return "N/A";
  return value.toFixed(decimals);
}

function InfoCard({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`panel-dark ${className}`}>
      <h2 className="text-green-400 font-bold tracking-widest uppercase text-sm mb-4 border-b border-green-500/20 pb-2">
        {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-center border-b border-green-500/10 pb-1">
      <span className="text-green-400/70 text-sm tracking-wide">{label}:</span>
      <span className="text-green-400 font-mono text-sm">{value}</span>
    </div>
  );
}

export default function StarlinkDetail() {
  const { data: starlink, isLoading, isError } = useOneStarlink();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <Loading />
      </div>
    );
  }

  if (isError || !starlink) {
    return (
      <div className="min-h-screen bg-black p-6">
        <ErrorMessage />
        <Link
          href="/"
          className="text-green-400 hover:text-green-300 hover:underline transition-colors mt-4 inline-block"
        >
          &larr; Retour au tableau de bord
        </Link>
      </div>
    );
  }

  const { spaceTrack } = starlink;

  return (
    <div className="min-h-screen bg-black text-green-400 p-6 font-mono">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <Link
          href="/"
          className="text-green-400 hover:text-green-300 hover:underline transition-colors"
        >
          &larr; Retour au tableau de bord
        </Link>
      </div>

      {/* Title */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-widest mb-2">
          {spaceTrack.OBJECT_NAME || "STARLINK SATELLITE"}
        </h1>
        <p className="text-green-400/60 text-sm tracking-wide">
          ID: {starlink.id} | NORAD: {spaceTrack.NORAD_CAT_ID || "N/A"}
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Position & Movement */}
        <InfoCard title="Position & Mouvement" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <InfoRow
                label="Latitude"
                value={`${formatNumber(starlink.latitude, 4)}°`}
              />
              <InfoRow
                label="Longitude"
                value={`${formatNumber(starlink.longitude, 4)}°`}
              />
              <InfoRow
                label="Altitude"
                value={
                  starlink.height_km
                    ? `${formatNumber(starlink.height_km)} km`
                    : "N/A"
                }
              />
            </div>
            <div>
              <InfoRow
                label="Vitesse"
                value={
                  starlink.velocity_kms
                    ? `${formatNumber(starlink.velocity_kms, 3)} km/s`
                    : "N/A"
                }
              />
              <InfoRow
                label="Période orbitale"
                value={
                  spaceTrack.PERIOD
                    ? `${formatNumber(spaceTrack.PERIOD, 2)} min`
                    : "N/A"
                }
              />
              <InfoRow
                label="Mouvement moyen"
                value={
                  spaceTrack.MEAN_MOTION
                    ? `${formatNumber(spaceTrack.MEAN_MOTION, 6)} rev/jour`
                    : "N/A"
                }
              />
            </div>
          </div>
        </InfoCard>

        {/* Orbital Parameters */}
        <InfoCard title="Paramètres Orbitaux">
          <InfoRow
            label="Inclinaison"
            value={`${formatNumber(spaceTrack.INCLINATION, 4)}°`}
          />
          <InfoRow
            label="Excentricité"
            value={formatNumber(spaceTrack.ECCENTRICITY, 6)}
          />
          <InfoRow
            label="Apoapsis"
            value={`${formatNumber(spaceTrack.APOAPSIS, 2)} km`}
          />
          <InfoRow
            label="Periapsis"
            value={`${formatNumber(spaceTrack.PERIAPSIS, 2)} km`}
          />
          <InfoRow
            label="Demi-grand axe"
            value={`${formatNumber(spaceTrack.SEMIMAJOR_AXIS, 2)} km`}
          />
        </InfoCard>

        {/* Launch Information */}
        <InfoCard title="Informations de Lancement">
          <InfoRow
            label="Date de lancement"
            value={formatDate(spaceTrack.LAUNCH_DATE)}
          />
          <InfoRow label="Site de lancement" value={spaceTrack.SITE || "N/A"} />
          <InfoRow label="Pays" value={spaceTrack.COUNTRY_CODE || "N/A"} />
          <InfoRow label="Version" value={starlink.version || "N/A"} />
          <InfoRow label="Launch ID" value={starlink.launch || "N/A"} />
        </InfoCard>

        {/* Orbital Elements */}
        <InfoCard title="Éléments Orbitaux">
          <InfoRow
            label="Ascension droite"
            value={`${formatNumber(spaceTrack.RA_OF_ASC_NODE, 4)}°`}
          />
          <InfoRow
            label="Argument du péricentre"
            value={`${formatNumber(spaceTrack.ARG_OF_PERICENTER, 4)}°`}
          />
          <InfoRow
            label="Anomalie moyenne"
            value={`${formatNumber(spaceTrack.MEAN_ANOMALY, 4)}°`}
          />
          <InfoRow
            label="Révolution à l'époque"
            value={formatNumber(spaceTrack.REV_AT_EPOCH, 0)}
          />
        </InfoCard>

        {/* Technical Details */}
        <InfoCard title="Détails Techniques">
          <InfoRow
            label="Type d'objet"
            value={spaceTrack.OBJECT_TYPE || "N/A"}
          />
          <InfoRow label="Taille RCS" value={spaceTrack.RCS_SIZE || "N/A"} />
          <InfoRow
            label="Type de classification"
            value={spaceTrack.CLASSIFICATION_TYPE || "N/A"}
          />
          <InfoRow
            label="Décadé"
            value={spaceTrack.DECAYED === 1 ? "Oui" : "Non"}
          />
          {spaceTrack.DECAY_DATE && (
            <InfoRow
              label="Date de décadence"
              value={formatDate(spaceTrack.DECAY_DATE)}
            />
          )}
        </InfoCard>

        {/* Tracking Data */}
        <InfoCard title="Données de Suivi">
          <InfoRow label="Époque" value={formatDate(spaceTrack.EPOCH)} />
          <InfoRow label="Référentiel" value={spaceTrack.REF_FRAME || "N/A"} />
          <InfoRow
            label="Système temporel"
            value={spaceTrack.TIME_SYSTEM || "N/A"}
          />
          <InfoRow
            label="Théorie des éléments moyens"
            value={spaceTrack.MEAN_ELEMENT_THEORY || "N/A"}
          />
          <InfoRow
            label="Type d'éphéméride"
            value={spaceTrack.EPHEMERIS_TYPE.toString()}
          />
        </InfoCard>

        {/* TLE Data */}
        {spaceTrack.TLE_LINE0 && (
          <InfoCard title="Données TLE" className="lg:col-span-3">
            <div className="space-y-2">
              <div className="bg-black/60 p-3 border border-green-500/20">
                <pre className="text-green-400/90 text-xs font-mono whitespace-pre-wrap break-all">
                  {spaceTrack.TLE_LINE0}
                </pre>
              </div>
              {spaceTrack.TLE_LINE1 && (
                <div className="bg-black/60 p-3 border border-green-500/20">
                  <pre className="text-green-400/90 text-xs font-mono whitespace-pre-wrap break-all">
                    {spaceTrack.TLE_LINE1}
                  </pre>
                </div>
              )}
              {spaceTrack.TLE_LINE2 && (
                <div className="bg-black/60 p-3 border border-green-500/20">
                  <pre className="text-green-400/90 text-xs font-mono whitespace-pre-wrap break-all">
                    {spaceTrack.TLE_LINE2}
                  </pre>
                </div>
              )}
            </div>
          </InfoCard>
        )}

        {/* Metadata */}
        <InfoCard title="Métadonnées" className="lg:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoRow
              label="Créé le"
              value={formatDate(spaceTrack.CREATION_DATE)}
            />
            <InfoRow label="Origine" value={spaceTrack.ORIGINATOR || "N/A"} />
            <InfoRow label="Centre" value={spaceTrack.CENTER_NAME || "N/A"} />
            <InfoRow
              label="Numéro d'ensemble"
              value={spaceTrack.ELEMENT_SET_NO.toString()}
            />
            {spaceTrack.COMMENT && (
              <div className="col-span-2 md:col-span-4">
                <div className="flex justify-between items-start border-b border-green-500/10 pb-1">
                  <span className="text-green-400/70 text-sm tracking-wide">
                    Commentaire:
                  </span>
                  <span className="text-green-400 font-mono text-sm text-right max-w-md">
                    {spaceTrack.COMMENT}
                  </span>
                </div>
              </div>
            )}
          </div>
        </InfoCard>
      </div>
    </div>
  );
}
