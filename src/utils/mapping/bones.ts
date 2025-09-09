export const boneMapping: Record<string, string> = {
  Bone0: "Femur",
  Bone1: "Foot",
  Bone2: "Fibula",
  Bone3: "Hand",
  Bone4: "Humerus",
  Bone5: "Jaw",
  Bone6: "Pelvis",
  Bone7: "Radius",
  Bone8: "Ribcage",
  Bone9: "Scapula",
  Bone10: "Skull",
  Bone11: "Spine",
  Bone12: "Ulna",
};

export const getBoneName = (boneKey: string): string => {
  return boneMapping[boneKey] || `Bone #${boneKey.replace("Bone", "")}`;
};
