import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { SelectableBadge } from '@/components/ui/SelectableBadge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { cn } from '@/lib/utils';
import { cardPreset, inputPreset } from '@/lib/designTokens';
import {
  KIDS_EQUIPMENT_TAGS,
  KIDS_EQUIPMENT_TAG_LABELS,
  KIDS_LOCATION_TYPES,
  KIDS_LOCATION_TYPE_LABELS,
  formatKidsInvisibleReasons,
  getKidsInvisibleReasons,
  isKidsLocationType,
} from '@/lib/kidsSpots';
import type { CuratedSpotStatus, KidsEquipmentTag, KidsLocationType } from '@/models/curated-spot';

import { Baby, Info } from 'lucide-react';

export interface KidsProfileCardProps {
  isEdit: boolean;
  disabled: boolean;
  status: CuratedSpotStatus;
  imageCount: number;
  kidsEnabled: boolean;
  setKidsEnabled: (value: boolean) => void;
  kidsLocationType: KidsLocationType;
  setKidsLocationType: (value: KidsLocationType) => void;
  suitableForToddlers: boolean;
  setSuitableForToddlers: (value: boolean) => void;
  suitableForSchoolKids: boolean;
  setSuitableForSchoolKids: (value: boolean) => void;
  kidsIsFree: boolean;
  setKidsIsFree: (value: boolean) => void;
  kidsIsBadWeatherTip: boolean;
  setKidsIsBadWeatherTip: (value: boolean) => void;
  kidsEquipmentTags: KidsEquipmentTag[];
  toggleKidsEquipmentTag: (tag: KidsEquipmentTag) => void;
  kidsNotificationSentAt: string | null;
}

function formatSentAt(iso: string): string {
  try {
    return new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' }).format(
      new Date(iso)
    );
  } catch {
    return iso;
  }
}

interface SwitchRowProps {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  disabled: boolean;
}

function SwitchRow({ id, label, hint, checked, onCheckedChange, disabled }: SwitchRowProps) {
  return (
    <div className="flex items-start gap-3 min-h-11">
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="mt-0.5"
      />
      <div className="space-y-1">
        <Label htmlFor={id} className="text-foreground">
          {label}
        </Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

export function KidsProfileCard({
  isEdit,
  disabled,
  status,
  imageCount,
  kidsEnabled,
  setKidsEnabled,
  kidsLocationType,
  setKidsLocationType,
  suitableForToddlers,
  setSuitableForToddlers,
  suitableForSchoolKids,
  setSuitableForSchoolKids,
  kidsIsFree,
  setKidsIsFree,
  kidsIsBadWeatherTip,
  setKidsIsBadWeatherTip,
  kidsEquipmentTags,
  toggleKidsEquipmentTag,
  kidsNotificationSentAt,
}: KidsProfileCardProps) {
  const fieldsDisabled = disabled || !kidsEnabled;
  const invisibleReasons = getKidsInvisibleReasons(status, imageCount);

  return (
    <Card className={cn(cardPreset)}>
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <Baby className="h-5 w-5 shrink-0" />
          Kids-Spot
        </CardTitle>
        <CardDescription>
          Kids-Profil dieses Spots. Ausstattung ist eine feste Liste und hat nichts mit den freien
          Spot-Keywords zu tun.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {isEdit && (
          <SwitchRow
            id="kids-enabled"
            label="Als Kids-Spot führen"
            hint="Deaktivieren und speichern entfernt nur das Kids-Profil; der Spot bleibt bestehen."
            checked={kidsEnabled}
            onCheckedChange={setKidsEnabled}
            disabled={disabled}
          />
        )}

        {!kidsEnabled && (
          <p className="text-sm text-muted-foreground">
            Dieser Spot ist kein Kids-Spot. Beim Speichern wird das Kids-Profil entfernt.
          </p>
        )}

        <div className={cn('space-y-5', !kidsEnabled && 'opacity-50')}>
          <div className="space-y-2">
            <Label htmlFor="kids-location-type" className="text-foreground">
              Standorttyp
            </Label>
            <Select
              value={kidsLocationType}
              onValueChange={v => {
                if (isKidsLocationType(v)) setKidsLocationType(v);
              }}
              disabled={fieldsDisabled}
            >
              <SelectTrigger id="kids-location-type" className={cn(inputPreset)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KIDS_LOCATION_TYPES.map(type => (
                  <SelectItem key={type} value={type}>
                    {KIDS_LOCATION_TYPE_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Geeignet für</p>
            <SwitchRow
              id="kids-toddlers"
              label="Kleinkind (0–5 Jahre)"
              checked={suitableForToddlers}
              onCheckedChange={setSuitableForToddlers}
              disabled={fieldsDisabled}
            />
            <SwitchRow
              id="kids-school-kids"
              label="Schulkind (ab 6 Jahren)"
              checked={suitableForSchoolKids}
              onCheckedChange={setSuitableForSchoolKids}
              disabled={fieldsDisabled}
            />
            <p className="text-xs text-muted-foreground">
              Mindestens eine Altersgruppe ist Pflicht; beide dürfen gleichzeitig aktiv sein.
            </p>
          </div>

          <SwitchRow
            id="kids-free"
            label="Kostenlos"
            hint="Kostenlos = Eintritt für alle frei (Kinder und Begleitpersonen). Konsum vor Ort, z. B. im Kindercafé, zählt nicht."
            checked={kidsIsFree}
            onCheckedChange={setKidsIsFree}
            disabled={fieldsDisabled}
          />

          <SwitchRow
            id="kids-bad-weather"
            label="Schlechtwetter-Tipp"
            hint="Redaktionelles Siegel für Spots, die sich bei Regen besonders lohnen. Unabhängig von Indoor/Outdoor – auch ein überdachter Outdoor-Spot kann ein Schlechtwetter-Tipp sein."
            checked={kidsIsBadWeatherTip}
            onCheckedChange={setKidsIsBadWeatherTip}
            disabled={fieldsDisabled}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Ausstattung</p>
            <div className="flex flex-wrap gap-2">
              {KIDS_EQUIPMENT_TAGS.map(tag => (
                <SelectableBadge
                  key={tag}
                  isSelected={kidsEquipmentTags.includes(tag)}
                  onClick={() => toggleKidsEquipmentTag(tag)}
                  disabled={fieldsDisabled}
                  className="min-h-8 px-3"
                >
                  {KIDS_EQUIPMENT_TAG_LABELS[tag]}
                </SelectableBadge>
              ))}
            </div>
          </div>
        </div>

        {kidsEnabled && invisibleReasons.length > 0 && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Noch nicht in der Kids-Ansicht sichtbar</AlertTitle>
            <AlertDescription>
              {formatKidsInvisibleReasons(invisibleReasons)}. Sichtbar wird der Spot mit Status
              ACTIVE und mindestens einem Foto; die Push wird dann automatisch vom Backend gesendet.
            </AlertDescription>
          </Alert>
        )}

        {isEdit && kidsNotificationSentAt && (
          <p className="text-sm text-muted-foreground">
            Die „Neuer Kids-Spot“-Push wurde am {formatSentAt(kidsNotificationSentAt)} gesendet und
            wird für diesen Spot nicht erneut gesendet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
