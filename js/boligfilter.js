"use strict";

// Filtrene i bygningskartet: hvilke valg som finnes, og hvilke boliger som passer.
// Lastes før app.js. Bruker `apartments` og `state` fra app.js når funksjonene kalles.

function roomChoices() {
  const rooms = new Set(apartments.map(bolig => bolig.rooms));
  return [...rooms].sort((a, b) => a - b).map(String);
}
const priceChoices = ["4500000", "5000000", "6000000"];
const minAreas = ["50", "55", "60", "70", "80"];
const sunChoices = ["morning", "day", "evening"];

const emptyFilters = () => ({rooms:"all", price:"all", minArea:"all", sun:"all", balcony:false});

function readLimit(value, wholeNumber) {
  if (typeof value !== "string" || value.trim() === "") return "all";
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || (wholeNumber && !Number.isSafeInteger(number))) return "all";
  return String(number);
}

function readFilters(saved = {}) {
  const pick = (value, choices) => choices.includes(value) ? value : "all";
  return {
    rooms: pick(saved.rooms, roomChoices()),
    price: readLimit(saved.price, true),
    minArea: readLimit(saved.minArea, false),
    sun: pick(saved.sun, sunChoices),
    balcony: saved.balcony === true
  };
}

function hasActiveFilters(filters) {
  const {balcony, ...choices} = filters;
  return balcony || Object.values(choices).some(value => value !== "all");
}

function matches() {
  const {rooms, price, minArea, sun, balcony} = state.filters;
  return apartments.filter(a =>
    (rooms === "all" || a.rooms === Number(rooms)) &&
    (price === "all" || a.price <= Number(price)) &&
    (minArea === "all" || a.area >= Number(minArea)) &&
    (sun === "all" || a.sun === sun) &&
    (!balcony || a.balcony)
  ).sort((a,b) => a.price - b.price);
}
