-- 2026-12-21 · Pedido de Ger: "el saldo negativo vale, dejalo que aparezca".
-- Antes, al cerrar el período, cerrar_periodo solo arrastraba el saldo del vendedor si era POSITIVO; un saldo negativo
-- (plata a favor del vendedor, p. ej. David cuando pone de la suya) quedaba en $0 y esa plata desaparecía de la cuenta.
-- Ahora se arrastra también el negativo (como una rendición 'saldo_arrastrado' con monto negativo, que todas las pantallas
-- ya suman tal cual). El resumen del historial guarda el saldo real (antes, greatest(0, saldo)).
-- Cambia SOLO esos tramos del texto actual de la función (con control de huella): si la función cambió, no hace nada y avisa.
do $mig$
declare d text; n text;
begin
  d := pg_get_functiondef('public.cerrar_periodo(text,integer[],boolean,text)'::regprocedure);
  if position('if v_saldo > 0 then v_arrastres' in d) = 0
     or position('''saldo'',greatest(0,v_saldo),''saldo_real'',v_saldo' in d) = 0
     or position('t_s := t_s + greatest(0,v_saldo);' in d) = 0 then
    raise exception 'cerrar_periodo no tiene el texto esperado: no se cambió nada';
  end if;
  n := replace(d, 'if v_saldo > 0 then v_arrastres', 'if round(v_saldo) <> 0 then v_arrastres');
  n := replace(n, '''saldo'',greatest(0,v_saldo),''saldo_real'',v_saldo', '''saldo'',v_saldo,''saldo_real'',v_saldo');
  n := replace(n, 't_s := t_s + greatest(0,v_saldo);', 't_s := t_s + v_saldo;');
  execute n;
end
$mig$;
