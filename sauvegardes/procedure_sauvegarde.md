# générer une sauvegarde au format personnalisé PostgreSQL.
# docker exec urbanwatt pg_dump -U urbanwatt_user -d urbanwatt -Fc -f /tmp/urbanwatt_backup.dump

# copie le fichier de sauvegarde vers ton ordinateur :
# docker cp urbanwatt:/tmp/urbanwatt_backup.dump .\sauvegardes\urbanwatt_backup.dump

# verifie sauvegarde 
# Get-Item .\sauvegardes\urbanwatt_backup.dump

# verifie si git l'ignore
# git check-ignore -v .\sauvegardes\urbanwatt_backup.dump

# créer deuxième base pour tester la sauvegarde.

# docker exec -it urbanwatt psql -U urbanwatt_user -d postgres -c "CREATE DATABASE urbanwatt_restore_test OWNER urbanwatt_user;"


# dois obtenir :
# CREATE DATABASE


# Restaurer la sauvegarde
# docker exec urbanwatt pg_restore -U urbanwatt_user -d urbanwatt_restore_test /tmp/urbanwatt_backup.dump

# vérifie les tables restaurées :
# docker exec -it urbanwatt psql -U urbanwatt_user -d urbanwatt_restore_test -c "\dt"

# on verifie le volume des deux bases pour voir si probleme
# docker exec urbanwatt psql -U urbanwatt_user -d urbanwatt -c "SELECT 'stations' AS table_name, COUNT(*) FROM stations UNION ALL SELECT 'bornes', COUNT(*) FROM bornes UNION ALL SELECT 'clients', COUNT(*) FROM clients UNION ALL SELECT 'vehicules', COUNT(*) FROM vehicules UNION ALL SELECT 'sessions_recharge', COUNT(*) FROM sessions_recharge UNION ALL SELECT 'paiements', COUNT(*) FROM paiements UNION ALL SELECT 'incidents', COUNT(*) FROM incidents UNION ALL SELECT 'techniciens', COUNT(*) FROM techniciens UNION ALL SELECT 'interventions', COUNT(*) FROM interventions;"

# docker exec urbanwatt psql -U urbanwatt_user -d urbanwatt_restore_test -c "SELECT 'stations' AS table_name, COUNT(*) FROM stations UNION ALL SELECT 'bornes', COUNT(*) FROM bornes UNION ALL SELECT 'clients', COUNT(*) FROM clients UNION ALL SELECT 'vehicules', COUNT(*) FROM vehicules UNION ALL SELECT 'sessions_recharge', COUNT(*) FROM sessions_recharge UNION ALL SELECT 'paiements', COUNT(*) FROM paiements UNION ALL SELECT 'incidents', COUNT(*) FROM incidents UNION ALL SELECT 'techniciens', COUNT(*) FROM techniciens UNION ALL SELECT 'interventions', COUNT(*) FROM interventions;"